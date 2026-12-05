import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createRequire } from 'node:module';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { GoogleGenAI } from '@google/genai';
import {
  CANONICAL_TEXTBOOKS,
  IndexedChunkRecord,
  TextbookId,
  TextbookPageRecord,
  activateIndexVersionAndCleanup,
  clearPagesForTextbook,
  deleteFailedDraftChunks,
  getFailedPages,
  getPageStats,
  getSuccessfulPages,
  getTextbookRecord,
  insertChunksForVersion,
  mapChapterToModule,
  updateTextbookProgress,
  upsertTextbookPage,
} from './ragDatabase.ts';

const execFileAsync = promisify(execFile);

const activeJobs = new Set<TextbookId>();

export function isTextbookProcessing(id: TextbookId): boolean {
  return activeJobs.has(id);
}

interface ExtractedLine {
  text: string;
  y: number;
  height: number;
}

interface RawPageExtract {
  pdfPageNumber: number;
  pageHeight: number;
  lines: ExtractedLine[];
  rawText: string;
  topMarginText: string;
  bottomMarginText: string;
  alnumCount: number;
}

function resolvePdfJsAssetDirs(): { standardFontDataUrl: string; cMapUrl: string } {
  let pkgDir = path.join(process.cwd(), 'node_modules', 'pdfjs-dist');
  try {
    const req = createRequire(import.meta.url);
    pkgDir = path.dirname(req.resolve('pdfjs-dist/package.json'));
  } catch {
    // Fallback to cwd node_modules/pdfjs-dist
  }
  // NodeBinaryDataFactory in pdfjs-dist passes `${baseUrl}${filename}` directly to fs.readFile(),
  // so baseUrl must be a filesystem directory path ending with a path separator (not a file:// URL).
  const stdFontsDir = path.join(pkgDir, 'standard_fonts') + path.sep;
  const cmapsDir = path.join(pkgDir, 'cmaps') + path.sep;
  return {
    standardFontDataUrl: stdFontsDir,
    cMapUrl: cmapsDir,
  };
}

async function openPdfDocument(pdfBytes: Uint8Array) {
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const { standardFontDataUrl, cMapUrl } = resolvePdfJsAssetDirs();
  const loadingTask = pdfjs.getDocument({
    data: pdfBytes,
    standardFontDataUrl,
    cMapUrl,
    cMapPacked: true,
    useSystemFonts: true,
    disableFontFace: true,
  });
  return loadingTask.promise;
}

async function extractRawPage(pdfDoc: any, pageNum: number): Promise<RawPageExtract> {
  const page = await pdfDoc.getPage(pageNum);
  const viewport = page.getViewport({ scale: 1.0 });
  const pageHeight = viewport.height || 792;
  const textContent = await page.getTextContent();

  // Group items by Y coordinate into ordered lines
  const rows: { y: number; items: { x: number; str: string; h: number }[] }[] = [];

  for (const item of textContent.items as any[]) {
    if (!item || typeof item.str !== 'string') continue;
    const str = item.str;
    if (!str.trim() && !item.hasEOL) continue;
    const tx = item.transform || [1, 0, 0, 1, 0, 0];
    const x = Number(tx[4] ?? 0);
    const y = Number(tx[5] ?? 0);
    const h = Math.abs(Number(item.height || tx[3] || 10));

    let row = rows.find(r => Math.abs(r.y - y) <= 2.8);
    if (!row) {
      row = { y, items: [] };
      rows.push(row);
    }
    row.items.push({ x, str, h });
  }

  // PDF origin is bottom-left: sort descending by y (top to bottom)
  rows.sort((a, b) => b.y - a.y);

  const lines: ExtractedLine[] = [];
  for (const row of rows) {
    row.items.sort((a, b) => a.x - b.x);
    let lineText = '';
    let maxH = 0;
    for (const it of row.items) {
      if (it.h > maxH) maxH = it.h;
      const chunk = it.str;
      if (!lineText) {
        lineText = chunk;
      } else if (chunk.startsWith(' ') || lineText.endsWith(' ')) {
        lineText += chunk;
      } else {
        lineText += ' ' + chunk;
      }
    }
    const cleaned = lineText.replace(/\s+/g, ' ').trim();
    if (cleaned) {
      lines.push({ text: cleaned, y: row.y, height: maxH });
    }
  }

  const topThreshold = pageHeight * 0.90;
  const bottomThreshold = pageHeight * 0.10;
  const topLines = lines.filter(l => l.y >= topThreshold).map(l => l.text);
  const bottomLines = lines.filter(l => l.y <= bottomThreshold).map(l => l.text);

  const rawText = lines.map(l => l.text).join('\n');
  const alnumCount = rawText.replace(/[^a-zA-Z0-9]/g, '').length;

  try {
    page.cleanup();
  } catch {
    // ignore cleanup error
  }

  return {
    pdfPageNumber: pageNum,
    pageHeight,
    lines,
    rawText,
    topMarginText: topLines.join(' | '),
    bottomMarginText: bottomLines.join(' | '),
    alnumCount,
  };
}

function extractMarginPageCandidate(marginLine: string): number | null {
  const trimmed = marginLine.trim();
  if (!trimmed) return null;
  const pure = trimmed.match(/^(?:page\s*)?(\d{1,4})$/i);
  if (pure) return Number(pure[1]);
  const edgeLeft = trimmed.match(/^(\d{1,4})\s+[A-Za-z]/);
  if (edgeLeft) return Number(edgeLeft[1]);
  const edgeRight = trimmed.match(/[A-Za-z]\s+(\d{1,4})$/);
  if (edgeRight) return Number(edgeRight[1]);
  return null;
}

function toCleanTitleCase(raw: string): string {
  const trimmed = raw.replace(/\s+/g, ' ').trim();
  if (!trimmed) return '';
  // Collapse spaced uppercase letters like "S U M M A R Y" or "R E Q U I R E M E N T S"
  const collapsed = collapseSpacedHeading(trimmed);
  if (collapsed !== collapsed.toLowerCase() && collapsed !== collapsed.toUpperCase()) {
    return collapsed;
  }
  const minor = new Set(['a', 'an', 'and', 'as', 'at', 'by', 'for', 'from', 'in', 'into', 'of', 'on', 'or', 'the', 'to', 'with', 'vs', 'versus']);
  return collapsed
    .toLowerCase()
    .split(/\s+/)
    .map((w, idx) => {
      if (w === 'webapps' || w === 'webapp') return 'WebApps';
      if (w === 'uml') return 'UML';
      if (w === 'cmmi') return 'CMMI';
      if (w === 'xp') return 'XP';
      if (w === 'ooa' || w === 'ood') return w.toUpperCase();
      if (idx > 0 && minor.has(w)) return w;
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(' ');
}

function collapseSpacedHeading(raw: string): string {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  const tokens = cleaned.split(' ');
  const singleOrDoubleCaps = tokens.filter(t => /^[A-Z]{1,2}[:\-\/]?$/.test(t)).length;
  if (tokens.length >= 4 && singleOrDoubleCaps >= Math.ceil(tokens.length * 0.65)) {
    const joined = tokens.join('');
    // Match known spaced Pressman headings cleanly if TOC wasn't matched
    if (joined === 'SUMMARY') return 'Summary';
    if (joined === 'KEYCONCEPTS') return 'Key Concepts';
    if (joined.startsWith('FURTHERREADINGS')) return 'Further Readings and Information Sources';
    if (joined.startsWith('PROBLEMSANDPOINTS')) return 'Problems and Points to Ponder';
    if (joined === 'THESOFTWAREPROCESS') return 'The Software Process';
    if (joined === 'REQUIREMENTSENGINEERING') return 'Requirements Engineering';
    if (joined === 'ESTABLISHINGTHEGROUNDWORK') return 'Establishing the Groundwork';
    if (joined === 'AFINALCOMMENT') return 'A Final Comment';
    if (joined === 'THECMMI') return 'The CMMI';
    return joined;
  }
  return cleaned;
}

interface ParsedToc {
  chapterTitles: Map<number, string>;
  sectionTitles: Map<string, string>;
  bodyStartPdfPage: number;
}

function parseTocFromPages(pages: { pdfPageNumber: number; text: string }[]): ParsedToc {
  const chapterTitles = new Map<number, string>();
  const sectionTitles = new Map<string, string>();
  let bodyStartPdfPage = 1;
  let lastTocPdfPage = 0;

  for (const p of pages) {
    if (p.pdfPageNumber > 45) break;
    const upperHead = p.text.slice(0, 260).toUpperCase();
    const isTocOrPreface =
      upperHead.includes('TABLE OF CONTENTS') ||
      upperHead.includes('CONTENTS AT A GLANCE') ||
      upperHead.includes('PREFACE');

    if (isTocOrPreface) {
      lastTocPdfPage = Math.max(lastTocPdfPage, p.pdfPageNumber);
    }

    if (upperHead.includes('TABLE OF CONTENTS') || upperHead.includes('CONTENTS AT A GLANCE')) {
      for (const rawLine of p.text.split('\n')) {
        const line = rawLine.replace(/\s+/g, ' ').trim();
        const cm = line.match(/^CHAPTER\s+(\d{1,2})\s+(.+?)\s+\d{1,4}$/i);
        if (cm) {
          const chNum = Number(cm[1]);
          if (chNum >= 1 && chNum <= 45) {
            chapterTitles.set(chNum, toCleanTitleCase(cm[2]));
          }
        }
        const sm = line.match(/^(\d{1,2}\.\d{1,2}(?:\.\d{1,2})?)\s+(.+?)\s+\d{1,4}$/);
        if (sm) {
          const secNum = sm[1];
          const secTitle = collapseSpacedHeading(sm[2]);
          if (secTitle && !sectionTitles.has(secNum)) {
            sectionTitles.set(secNum, secTitle);
          }
        }
      }
    }

    if (
      lastTocPdfPage > 0 &&
      p.pdfPageNumber > lastTocPdfPage &&
      (/K\s*E\s*Y|C\s*O\s*N\s*C\s*E\s*P\s*T\s*S/i.test(p.text) ||
        /\bSOFTWARE AND\b/i.test(p.text.slice(0, 120)))
    ) {
      if (bodyStartPdfPage === 1) {
        bodyStartPdfPage = p.pdfPageNumber;
      }
    }
  }

  if (bodyStartPdfPage === 1 && lastTocPdfPage > 0) {
    bodyStartPdfPage = lastTocPdfPage + 1;
  }

  return { chapterTitles, sectionTitles, bodyStartPdfPage };
}

function detectRunningHeaderInfo(lines: ExtractedLine[]): {
  chapterNumber: number | null;
  chapterTitle: string | null;
  printedPage: number | null;
  isAppendix: number | null;
  appendixTitle: string | null;
  isReferences: boolean;
  isBookIndex: boolean;
} {
  for (const l of lines.slice(0, 5)) {
    const t = l.text.replace(/\s+/g, ' ').trim();

    // "CHAPTER 2 PROCESS MODELS 39" or "2 CHAPTER 1 SOFTWARE AND SOFTWARE ENGINEERING"
    let m = t.match(/^(?:(\d{1,4})\s+)?CHAPTER\s+(\d{1,2})\s+([A-Z][A-Za-z0-9\s,&:\-\/'’()]+?)(?:\s+(\d{1,4}))?$/);
    if (m) {
      return {
        chapterNumber: Number(m[2]),
        chapterTitle: toCleanTitleCase(m[3]),
        printedPage: m[1] ? Number(m[1]) : m[4] ? Number(m[4]) : null,
        isAppendix: null,
        appendixTitle: null,
        isReferences: false,
        isBookIndex: false,
      };
    }

    // "842 APPENDIX 1 AN INTRODUCTION TO UML" or "APPENDIX 1 AN INTRODUCTION TO UML 843"
    m = t.match(/^(?:(\d{1,4})\s+)?APPENDIX\s+(\d{1,2})\s+([A-Z][A-Za-z0-9\s,&:\-\/'’()]+?)(?:\s+(\d{1,4}))?$/);
    if (m) {
      return {
        chapterNumber: null,
        chapterTitle: null,
        printedPage: m[1] ? Number(m[1]) : m[4] ? Number(m[4]) : null,
        isAppendix: Number(m[2]),
        appendixTitle: `Appendix ${m[2]}: ${toCleanTitleCase(m[3])}`,
        isReferences: false,
        isBookIndex: false,
      };
    }

    // "872 REFERENCES" or "REFERENCES 873"
    m = t.match(/^(?:(\d{1,4})\s+)?REFERENCES(?:\s+(\d{1,4}))?$/);
    if (m) {
      return {
        chapterNumber: null,
        chapterTitle: null,
        printedPage: m[1] ? Number(m[1]) : m[2] ? Number(m[2]) : null,
        isAppendix: null,
        appendixTitle: null,
        isReferences: true,
        isBookIndex: false,
      };
    }

    // "890 INDEX" or "INDEX 891"
    m = t.match(/^(?:(\d{1,4})\s+)?INDEX(?:\s+(\d{1,4}))?$/);
    if (m) {
      return {
        chapterNumber: null,
        chapterTitle: null,
        printedPage: m[1] ? Number(m[1]) : m[2] ? Number(m[2]) : null,
        isAppendix: null,
        appendixTitle: null,
        isReferences: false,
        isBookIndex: true,
      };
    }
  }

  return {
    chapterNumber: null,
    chapterTitle: null,
    printedPage: null,
    isAppendix: null,
    appendixTitle: null,
    isReferences: false,
    isBookIndex: false,
  };
}

function normalizeHeaderDecoration(text: string): string {
  return text.replace(/\d+/g, '#').replace(/\s+/g, ' ').trim().toLowerCase();
}

function detectChapterAndSection(
  lines: ExtractedLine[],
  currentChapter: { num: number | null; title: string },
  currentSection: { num: string; title: string },
  toc?: ParsedToc
): {
  chapterNumber: number | null;
  chapterTitle: string;
  sectionNumber: string;
  sectionTitle: string;
  hasFigures: boolean;
  headerPrintedPage: number | null;
  isBackMatter: boolean;
} {
  let chapterNumber = currentChapter.num;
  let chapterTitle = currentChapter.title;
  let sectionNumber = currentSection.num;
  let sectionTitle = currentSection.title;
  let hasFigures = false;

  const headerInfo = detectRunningHeaderInfo(lines);
  if (headerInfo.isReferences || headerInfo.isBookIndex) {
    return {
      chapterNumber: null,
      chapterTitle: headerInfo.isReferences ? 'References' : 'Index',
      sectionNumber: '',
      sectionTitle: headerInfo.isReferences ? 'References' : 'Index',
      hasFigures: false,
      headerPrintedPage: headerInfo.printedPage,
      isBackMatter: true,
    };
  }

  if (headerInfo.isAppendix !== null) {
    return {
      chapterNumber: null,
      chapterTitle: headerInfo.appendixTitle || `Appendix ${headerInfo.isAppendix}`,
      sectionNumber: `A${headerInfo.isAppendix}`,
      sectionTitle: headerInfo.appendixTitle || `Appendix ${headerInfo.isAppendix}`,
      hasFigures: lines.some(l => /^(?:fig(?:ure)?\.?\s*[A\d]+(?:\.\d+)?)\b/i.test(l.text.trim())),
      headerPrintedPage: headerInfo.printedPage,
      isBackMatter: false,
    };
  }

  if (headerInfo.chapterNumber !== null) {
    const chNum = headerInfo.chapterNumber;
    if (chapterNumber !== chNum) {
      chapterNumber = chNum;
      chapterTitle = toc?.chapterTitles.get(chNum) || headerInfo.chapterTitle || `Chapter ${chNum}`;
      sectionNumber = `${chNum}.0`;
      sectionTitle = chapterTitle;
    } else if (toc?.chapterTitles.has(chNum)) {
      chapterTitle = toc.chapterTitles.get(chNum)!;
    } else if (headerInfo.chapterTitle) {
      chapterTitle = headerInfo.chapterTitle;
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].text.trim();
    if (/^(?:fig(?:ure)?\.?\s*\d+(?:\.\d+)?)\b/i.test(line)) {
      hasFigures = true;
    }

    // Match numbered section headings like "2.3.1 The Waterfall Model" or "5.1 R E Q U I R E M E N T S..."
    const secMatch = line.match(/^(\d{1,2}\.\d{1,2}(?:\.\d{1,2})?)\s+([A-Z][A-Za-z0-9\s,&:\-\/()’']{2,110})$/);
    if (secMatch) {
      const secNum = secMatch[1];
      const majorCh = Number(secNum.split('.')[0]);
      const rawSecTitle = secMatch[2].trim();
      const isValidNextChapter =
        majorCh >= 1 &&
        majorCh <= 45 &&
        (chapterNumber === null || majorCh === chapterNumber || majorCh === chapterNumber + 1);

      if (isValidNextChapter && !/\.$/.test(rawSecTitle) && !/^\d/.test(rawSecTitle)) {
        if (chapterNumber !== majorCh) {
          chapterNumber = majorCh;
          chapterTitle = toc?.chapterTitles.get(majorCh) || `Chapter ${majorCh}`;
        }
        sectionNumber = secNum;
        sectionTitle = toc?.sectionTitles.get(secNum) || collapseSpacedHeading(rawSecTitle);
      }
    }
  }

  return {
    chapterNumber,
    chapterTitle,
    sectionNumber,
    sectionTitle,
    hasFigures,
    headerPrintedPage: headerInfo.printedPage,
    isBackMatter: false,
  };
}

async function renderPdfPageToPng(pdfPath: string, pageNum: number): Promise<string | null> {
  const tmpPng = path.join(os.tmpdir(), `sepm-ocr-${Date.now()}-${pageNum}-${Math.random().toString(36).slice(2, 7)}.png`);
  try {
    await execFileAsync('gs', [
      '-dNOPAUSE',
      '-dBATCH',
      '-dSAFER',
      '-sDEVICE=png16m',
      '-r150',
      `-dFirstPage=${pageNum}`,
      `-dLastPage=${pageNum}`,
      `-sOutputFile=${tmpPng}`,
      pdfPath,
    ], { timeout: 30000 });
    if (fs.existsSync(tmpPng)) {
      return tmpPng;
    }
    return null;
  } catch {
    if (fs.existsSync(tmpPng)) {
      fs.unlinkSync(tmpPng);
    }
    return null;
  }
}

async function runOcrOnImage(
  pngPath: string,
  aiClient?: GoogleGenAI
): Promise<{ text: string; isBlank: boolean }> {
  if (aiClient && process.env.GEMINI_API_KEY) {
    try {
      const imgBytes = fs.readFileSync(pngPath);
      const base64 = imgBytes.toString('base64');
      const res = await aiClient.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: 'image/png',
                data: base64,
              },
            },
            {
              text: 'Transcribe ONLY the clearly visible printed textbook text, headings, formulas, tables, and diagram labels on this page in reading order. If the page is blank, purely solid color/empty, or contains no readable text or diagram labels, output ONLY the exact token [BLANK_PAGE]. NEVER invent, guess, or hallucinate content.',
            },
          ],
        },
      });
      const txt = (res.text || '').trim();
      if (txt.includes('[BLANK_PAGE]')) {
        return { text: '', isBlank: true };
      }
      if (txt.length > 15) {
        return { text: txt, isBlank: false };
      }
    } catch {
      // Fallback to local Tesseract OCR below
    }
  }

  try {
    const { createWorker } = await import('tesseract.js');
    const worker = await createWorker('eng');
    try {
      const { data } = await worker.recognize(pngPath);
      const tesseractTxt = (data?.text || '').trim();
      if (!tesseractTxt || tesseractTxt.replace(/[^a-zA-Z0-9]/g, '').length === 0) {
        return { text: '', isBlank: true };
      }
      return { text: tesseractTxt, isBlank: false };
    } finally {
      await worker.terminate();
    }
  } catch {
    return { text: '', isBlank: false };
  }
}

async function processSinglePage(
  pdfDoc: any,
  pdfPath: string,
  textbookId: TextbookId,
  pageNum: number,
  repeatedDecorations: Set<string>,
  verifiedOffset: number | null,
  currentChapter: { num: number | null; title: string },
  currentSection: { num: string; title: string },
  aiClient?: GoogleGenAI
): Promise<{
  record: TextbookPageRecord;
  nextChapter: { num: number | null; title: string };
  nextSection: { num: string; title: string };
}> {
  const bookMeta = CANONICAL_TEXTBOOKS[textbookId];
  let lastError: string | null = null;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const raw = await extractRawPage(pdfDoc, pageNum);

      // Filter out repeated running margin headers/footers only if verified across multiple pages
      const topThreshold = raw.pageHeight * 0.90;
      const bottomThreshold = raw.pageHeight * 0.10;

      const filteredLines = raw.lines.filter(line => {
        const inMargin = line.y >= topThreshold || line.y <= bottomThreshold;
        if (!inMargin) return true;
        const norm = normalizeHeaderDecoration(line.text);
        if (repeatedDecorations.has(norm) && line.text.length <= 95) {
          return false;
        }
        if (/^(?:page\s*)?\d{1,4}$/i.test(line.text.trim())) {
          return false;
        }
        return true;
      });

      let cleanedText = filteredLines.map(l => l.text).join('\n').trim();
      const cleanedAlnum = cleanedText.replace(/[^a-zA-Z0-9]/g, '').length;

      const detected = detectChapterAndSection(filteredLines, currentChapter, currentSection);
      const nextChapter = { num: detected.chapterNumber, title: detected.chapterTitle };
      const nextSection = { num: detected.sectionNumber, title: detected.sectionTitle };

      // Check verified printed page number (running header folio or verified margin offset)
      let printedPageNumber: number | null = detected.headerPrintedPage;
      const topCand = extractMarginPageCandidate(raw.topMarginText);
      const botCand = extractMarginPageCandidate(raw.bottomMarginText);
      const cand = botCand ?? topCand;
      if (printedPageNumber === null && cand !== null && cand > 0 && cand <= 1600) {
        if (verifiedOffset !== null && Math.abs(pageNum - cand - verifiedOffset) <= 2) {
          printedPageNumber = cand;
        } else if (
          verifiedOffset === null &&
          (/^(?:page\s*)?\d{1,4}$/i.test(raw.bottomMarginText.trim()) ||
            /^(?:page\s*)?\d{1,4}$/i.test(raw.topMarginText.trim()))
        ) {
          printedPageNumber = cand;
        }
      }

      let needsOcr = false;
      let extractionMethod: 'text' | 'ocr' | 'failed' = 'text';
      let extractionStatus: 'success' | 'ocr_success' | 'failed' = 'success';

      // Scanned or image-heavy page detection
      if (cleanedAlnum < 45) {
        needsOcr = true;
        const pngPath = await renderPdfPageToPng(pdfPath, pageNum);
        if (pngPath) {
          try {
            const ocrResult = await runOcrOnImage(pngPath, aiClient);
            if (ocrResult.isBlank) {
              cleanedText = '';
              extractionMethod = 'text';
              extractionStatus = 'success';
              needsOcr = false;
            } else if (ocrResult.text.replace(/[^a-zA-Z0-9]/g, '').length >= 15) {
              cleanedText = ocrResult.text;
              extractionMethod = 'ocr';
              extractionStatus = 'ocr_success';
              const ocrLines = ocrResult.text.split('\n').map(t => ({ text: t.trim(), y: 0, height: 10 })).filter(l => l.text);
              const ocrDetected = detectChapterAndSection(ocrLines, nextChapter, nextSection);
              nextChapter.num = ocrDetected.chapterNumber;
              nextChapter.title = ocrDetected.chapterTitle;
              nextSection.num = ocrDetected.sectionNumber;
              nextSection.title = ocrDetected.sectionTitle;
            } else {
              extractionMethod = 'ocr';
              extractionStatus = 'failed';
              lastError = 'Scanned page produced insufficient readable text after OCR.';
            }
          } finally {
            if (fs.existsSync(pngPath)) {
              fs.unlinkSync(pngPath);
            }
          }
        } else {
          extractionMethod = 'ocr';
          extractionStatus = 'failed';
          lastError = 'Failed to render scanned PDF page for OCR.';
        }
      } else if (detected.hasFigures && cleanedAlnum < 220 && aiClient && process.env.GEMINI_API_KEY) {
        // Sparse page containing a textbook diagram/figure: enrich figure text via Vision OCR
        const pngPath = await renderPdfPageToPng(pdfPath, pageNum);
        if (pngPath) {
          try {
            const figureOcr = await runOcrOnImage(pngPath, aiClient);
            if (!figureOcr.isBlank && figureOcr.text && figureOcr.text.length > cleanedText.length + 25) {
              cleanedText = `${cleanedText}\n\n[Extracted Figure / Diagram Details]\n${figureOcr.text}`;
            }
          } finally {
            if (fs.existsSync(pngPath)) {
              fs.unlinkSync(pngPath);
            }
          }
        }
      }

      const syllabusModule = mapChapterToModule(textbookId, nextChapter.num);

      return {
        record: {
          textbookId,
          pdfPageNumber: pageNum,
          bookTitle: bookMeta.title,
          author: bookMeta.author,
          edition: bookMeta.edition,
          printedPageNumber,
          chapterNumber: nextChapter.num,
          chapterTitle: nextChapter.title || (nextChapter.num ? `Chapter ${nextChapter.num}` : 'Unnumbered Section'),
          sectionNumber: nextSection.num || (nextChapter.num ? `${nextChapter.num}.0` : '0.0'),
          sectionTitle: nextSection.title || nextChapter.title || 'General Textbook Content',
          syllabusModule,
          extractedContent: cleanedText,
          extractionMethod,
          extractionStatus,
          needsOcr,
          hasFigures: detected.hasFigures,
          errorMessage: extractionStatus === 'failed' ? lastError : null,
          updatedAt: Date.now(),
        },
        nextChapter,
        nextSection,
      };
    } catch (err: any) {
      lastError = err?.message || 'Unknown page extraction error';
      if (attempt < 2) {
        await new Promise(r => setTimeout(r, 150));
      }
    }
  }

  return {
    record: {
      textbookId,
      pdfPageNumber: pageNum,
      bookTitle: bookMeta.title,
      author: bookMeta.author,
      edition: bookMeta.edition,
      printedPageNumber: null,
      chapterNumber: currentChapter.num,
      chapterTitle: currentChapter.title || 'Unknown Chapter',
      sectionNumber: currentSection.num || '0.0',
      sectionTitle: currentSection.title || 'Unknown Section',
      syllabusModule: mapChapterToModule(textbookId, currentChapter.num),
      extractedContent: '',
      extractionMethod: 'failed',
      extractionStatus: 'failed',
      needsOcr: false,
      hasFigures: false,
      errorMessage: lastError || 'Page extraction failed after retry',
      updatedAt: Date.now(),
    },
    nextChapter: currentChapter,
    nextSection: currentSection,
  };
}

function extractKeyTermsFromChunk(text: string, sectionTitle: string): string[] {
  const terms = new Set<string>();
  if (sectionTitle && sectionTitle !== 'General Textbook Content') {
    terms.add(sectionTitle);
  }
  // Capture capitalized multi-word technical terms and acronyms (e.g., COCOMO, NPV, ROI, UML, QFD, XP, TDD)
  const acronyms = text.match(/\b[A-Z]{2,8}(?:-\d+)?\b/g) || [];
  for (const a of acronyms) {
    if (!['PDF', 'THE', 'AND', 'FOR', 'WITH', 'FROM'].includes(a) && terms.size < 10) {
      terms.add(a);
    }
  }
  return Array.from(terms).slice(0, 8);
}

function isSummaryOrExerciseHeading(title: string): boolean {
  const t = collapseSpacedHeading(title).toLowerCase().trim();
  return (
    t === 'summary' ||
    t.startsWith('problems and points') ||
    t.startsWith('further readings') ||
    t === 'references' ||
    t === 'index'
  );
}

function isRunningHeaderNoiseLine(line: string): boolean {
  const t = line.replace(/\s+/g, ' ').trim();
  if (/^(?:\d{1,4}\s+)?CHAPTER\s+\d{1,2}\s+[A-Z0-9\s,&:\-\/'’()]+(?:\s+\d{1,4})?$/.test(t)) return true;
  if (/^(?:\d{1,4}\s+)?PART\s+(?:ONE|TWO|THREE|FOUR|FIVE)\s+[A-Z\s]+(?:\s+\d{1,4})?$/.test(t)) return true;
  if (/^(?:\d{1,4}\s+)?APPENDIX\s+\d{1,2}\s+[A-Z\s]+(?:\s+\d{1,4})?$/.test(t)) return true;
  if (/^uote:\s*$/i.test(t)) return true;
  return false;
}

function buildSemanticChunksFromPages(
  textbookId: TextbookId,
  pages: TextbookPageRecord[],
  indexVersion: number
): Omit<IndexedChunkRecord, 'embedding'>[] {
  const chunks: Omit<IndexedChunkRecord, 'embedding'>[] = [];
  if (pages.length === 0) return chunks;

  const toc = parseTocFromPages(
    pages.map(p => ({ pdfPageNumber: p.pdfPageNumber, text: p.extractedContent }))
  );

  // Determine reliable printed-page offset from running headers (e.g., PDF page 32 - Print 3 = 29)
  const offsetCounts = new Map<number, number>();
  for (const p of pages) {
    if (p.pdfPageNumber < toc.bodyStartPdfPage) continue;
    const lines = p.extractedContent.split('\n').map(l => ({ text: l.trim(), y: 0, height: 10 })).filter(l => l.text);
    const hdr = detectRunningHeaderInfo(lines);
    if (hdr.printedPage !== null && hdr.printedPage > 0 && p.pdfPageNumber > hdr.printedPage) {
      const off = p.pdfPageNumber - hdr.printedPage;
      offsetCounts.set(off, (offsetCounts.get(off) || 0) + 1);
    }
  }
  let verifiedOffset: number | null = null;
  let bestOffCnt = 0;
  offsetCounts.forEach((cnt, off) => {
    if (cnt > bestOffCnt) {
      bestOffCnt = cnt;
      verifiedOffset = off;
    }
  });
  if (bestOffCnt < 5) verifiedOffset = null;

  interface SectionSegment {
    module: number | null;
    chapterNumber: number | null;
    chapterTitle: string;
    sectionNumber: string;
    sectionTitle: string;
    chunkKind: 'explanatory' | 'summary' | 'front_matter' | 'back_matter';
    entries: { pdfPage: number; printedPage: number | null; text: string }[];
  }

  const segments: SectionSegment[] = [];
  let curChapter: { num: number | null; title: string } = { num: null, title: 'Front Matter' };
  let curSection: { num: string; title: string } = { num: '0.0', title: 'Front Matter' };
  let inAppendix: { num: number; title: string } | null = null;
  let inBackMatter: 'References' | 'Index' | null = null;
  let curKind: 'explanatory' | 'summary' | 'front_matter' | 'back_matter' = 'front_matter';

  const appendTextToSegment = (
    pdfPage: number,
    printedPage: number | null,
    text: string
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const moduleNum =
      inAppendix?.num === 1
        ? 2
        : inBackMatter || curKind === 'front_matter' || curKind === 'back_matter'
          ? null
          : mapChapterToModule(textbookId, curChapter.num);

    const chNum = inAppendix || inBackMatter ? null : curChapter.num;
    const chTitle = inAppendix
      ? inAppendix.title
      : inBackMatter
        ? inBackMatter
        : curChapter.title;

    const prev = segments[segments.length - 1];
    const sameSegment =
      prev &&
      prev.chapterNumber === chNum &&
      prev.chapterTitle === chTitle &&
      prev.sectionNumber === curSection.num &&
      prev.sectionTitle === curSection.title &&
      prev.chunkKind === curKind;

    if (sameSegment) {
      const lastEntry = prev.entries[prev.entries.length - 1];
      if (lastEntry && lastEntry.pdfPage === pdfPage) {
        lastEntry.text = `${lastEntry.text}\n${trimmed}`;
      } else {
        prev.entries.push({ pdfPage, printedPage, text: trimmed });
      }
    } else {
      segments.push({
        module: moduleNum,
        chapterNumber: chNum,
        chapterTitle: chTitle,
        sectionNumber: curSection.num,
        sectionTitle: curSection.title,
        chunkKind: curKind,
        entries: [{ pdfPage, printedPage, text: trimmed }],
      });
    }
  };

  for (const p of pages) {
    if (!p.extractedContent.trim()) continue;
    const lines = p.extractedContent.split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length === 0) continue;

    // Front matter (Title, TOC, Preface) before Chapter 1 starts
    if (p.pdfPageNumber < toc.bodyStartPdfPage) {
      curKind = 'front_matter';
      curChapter = { num: null, title: 'Front Matter' };
      curSection = { num: '0.0', title: 'Table of Contents / Preface' };
      appendTextToSegment(p.pdfPageNumber, p.printedPageNumber, lines.join('\n'));
      continue;
    }

    // Chapter 1 first page transition
    if (p.pdfPageNumber === toc.bodyStartPdfPage && curChapter.num === null) {
      curChapter = { num: 1, title: toc.chapterTitles.get(1) || 'Software and Software Engineering' };
      curSection = { num: '1.0', title: curChapter.title };
      curKind = 'explanatory';
    }

    const lineObjs = lines.map(text => ({ text, y: 0, height: 10 }));
    const hdr = detectRunningHeaderInfo(lineObjs);
    const verifiedPrintPage =
      hdr.printedPage ??
      p.printedPageNumber ??
      (verifiedOffset !== null && p.pdfPageNumber > verifiedOffset
        ? p.pdfPageNumber - verifiedOffset
        : null);

    // Detect entry into References / Index / Praise back matter
    const topJoin = lines.slice(0, 3).join(' ').toUpperCase();
    if (hdr.isReferences || /^REFERENCES\b/.test(lines[0].toUpperCase())) {
      inBackMatter = 'References';
      inAppendix = null;
      curKind = 'back_matter';
      curSection = { num: 'REF', title: 'References' };
    } else if (hdr.isBookIndex || /^INDEX\b/.test(lines[0].toUpperCase()) || (inBackMatter && p.pdfPageNumber >= 925)) {
      inBackMatter = 'Index';
      inAppendix = null;
      curKind = 'back_matter';
      curSection = { num: 'IDX', title: 'Index' };
    } else if (hdr.isAppendix !== null || /^A\s*P\s*P\s*E\s*N\s*D\s*I\s*X\b/i.test(topJoin)) {
      inBackMatter = null;
      const appNum = hdr.isAppendix ?? (topJoin.includes('OBJECT-ORIENTED') ? 2 : 1);
      const appTitle =
        hdr.appendixTitle ||
        (appNum === 2 ? 'Appendix 2: Object-Oriented Concepts' : 'Appendix 1: An Introduction to UML');
      inAppendix = { num: appNum, title: appTitle };
      curKind = 'explanatory';
      curSection = { num: `A${appNum}`, title: appTitle };
    } else if (!inBackMatter && !inAppendix && hdr.chapterNumber !== null) {
      const chNum = hdr.chapterNumber;
      const chTitle = toc.chapterTitles.get(chNum) || hdr.chapterTitle || `Chapter ${chNum}`;
      if (curChapter.num !== chNum) {
        curChapter = { num: chNum, title: chTitle };
        curSection = { num: `${chNum}.0`, title: chTitle };
        curKind = 'explanatory';
      } else {
        curChapter.title = chTitle;
      }
    }

    // Update page record in DB with clean verified metadata so Page Inspector & DB stay accurate too
    const pageModule =
      inAppendix?.num === 1
        ? 2
        : inBackMatter || curKind === 'front_matter'
          ? null
          : mapChapterToModule(textbookId, curChapter.num);
    upsertTextbookPage({
      ...p,
      printedPageNumber: verifiedPrintPage,
      chapterNumber: inAppendix || inBackMatter ? null : curChapter.num,
      chapterTitle: inAppendix ? inAppendix.title : inBackMatter || curChapter.title,
      sectionNumber: curSection.num,
      sectionTitle: curSection.title,
      syllabusModule: pageModule,
    });

    if (inBackMatter) {
      appendTextToSegment(p.pdfPageNumber, verifiedPrintPage, lines.join('\n'));
      continue;
    }

    // Walk lines on the page and split cleanly at exact section boundaries!
    let buffer: string[] = [];
    const flushBuffer = () => {
      if (buffer.length > 0) {
        appendTextToSegment(p.pdfPageNumber, verifiedPrintPage, buffer.join('\n'));
        buffer = [];
      }
    };

    for (const rawLine of lines) {
      if (isRunningHeaderNoiseLine(rawLine)) {
        continue;
      }

      // Check chapter opener heading: e.g. "2 PROCESS MODELS" or "CHAPTER 2 PROCESS MODELS"
      const openerMatch = rawLine.match(/^CHAPTER\s+(\d{1,2})\b/i);
      if (openerMatch && !inAppendix) {
        const nextCh = Number(openerMatch[1]);
        if (nextCh >= 1 && nextCh <= 45 && (curChapter.num === null || nextCh === curChapter.num || nextCh === curChapter.num + 1)) {
          flushBuffer();
          const title = toc.chapterTitles.get(nextCh) || `Chapter ${nextCh}`;
          curChapter = { num: nextCh, title };
          curSection = { num: `${nextCh}.0`, title };
          curKind = 'explanatory';
          continue;
        }
      }

      // Check end-of-chapter Problems / Further Readings markers
      const collapsedLine = collapseSpacedHeading(rawLine);
      if (
        /^PROBLEMS AND POINTS TO PONDER$/i.test(collapsedLine) ||
        /^FURTHER READINGS AND INFORMATION SOURCES$/i.test(collapsedLine)
      ) {
        flushBuffer();
        curKind = 'summary';
        curSection = {
          num: curChapter.num ? `${curChapter.num}.EOC` : curSection.num,
          title: toCleanTitleCase(collapsedLine),
        };
        continue;
      }

      // Check numbered section heading like "2.3.1 The Waterfall Model" or "5.8 S U M M A R Y"
      const secMatch = rawLine.match(/^(\d{1,2}\.\d{1,2}(?:\.\d{1,2})?)\s+([A-Za-z][A-Za-z0-9\s,&:\-\/()’']{2,115})$/);
      if (secMatch && !inAppendix) {
        const secNum = secMatch[1];
        const majorCh = Number(secNum.split('.')[0]);
        const tocTitle = toc.sectionTitles.get(secNum);
        const candidateTitle = tocTitle || collapseSpacedHeading(secMatch[2]);
        const plausibleChapter =
          majorCh >= 1 &&
          majorCh <= 45 &&
          (curChapter.num === null || majorCh === curChapter.num || majorCh === curChapter.num + 1);

        // Require TOC match or clean heading shape (never sentence ending with a period)
        if (plausibleChapter && (Boolean(tocTitle) || (!/\.$/.test(secMatch[2].trim()) && secMatch[2].trim().length <= 75))) {
          flushBuffer();
          if (curChapter.num !== majorCh) {
            curChapter = {
              num: majorCh,
              title: toc.chapterTitles.get(majorCh) || `Chapter ${majorCh}`,
            };
          }
          curSection = { num: secNum, title: candidateTitle };
          curKind = isSummaryOrExerciseHeading(candidateTitle) ? 'summary' : 'explanatory';
          buffer.push(`${secNum} ${candidateTitle}`);
          continue;
        }
      }

      buffer.push(rawLine);
    }

    flushBuffer();
  }

  const TARGET_CHUNK_CHARS = 1800;
  const OVERLAP_CHARS = 220;
  let globalChunkIdx = 0;

  for (const seg of segments) {
    // Skip front_matter (TOC/Preface) and back_matter (References/Index) from searchable chunks
    // so TOC lines, reference citations, and book index entries NEVER masquerade as textbook explanations
    if (seg.chunkKind === 'front_matter' || seg.chunkKind === 'back_matter') {
      continue;
    }

    const units: { pdfPage: number; printedPage: number | null; text: string }[] = [];
    for (const entry of seg.entries) {
      const paras = entry.text.split(/\n{2,}/).map(s => s.trim()).filter(Boolean);
      if (paras.length <= 1 && entry.text.length > TARGET_CHUNK_CHARS) {
        const lines = entry.text.split('\n').map(s => s.trim()).filter(Boolean);
        let buf = '';
        for (const l of lines) {
          if (buf.length + l.length + 1 > 900 && buf.length > 0) {
            units.push({ pdfPage: entry.pdfPage, printedPage: entry.printedPage, text: buf });
            buf = l;
          } else {
            buf = buf ? `${buf}\n${l}` : l;
          }
        }
        if (buf) units.push({ pdfPage: entry.pdfPage, printedPage: entry.printedPage, text: buf });
      } else {
        for (const p of paras) {
          units.push({ pdfPage: entry.pdfPage, printedPage: entry.printedPage, text: p });
        }
      }
    }

    if (units.length === 0) continue;

    let currentText = '';
    let pdfStart = units[0].pdfPage;
    let pdfEnd = units[0].pdfPage;
    let printStart: number | null = units[0].printedPage;
    let printEnd: number | null = units[0].printedPage;
    let prevOverlapTail = '';

    const flushChunk = () => {
      const trimmed = currentText.trim();
      if (!trimmed) return;
      const chunkText = prevOverlapTail && trimmed.length < TARGET_CHUNK_CHARS
        ? `${prevOverlapTail}\n${trimmed}`
        : trimmed;

      const keyTerms = extractKeyTermsFromChunk(chunkText, seg.sectionTitle);
      const tokenCount = chunkText.split(/\s+/).filter(Boolean).length;

      chunks.push({
        id: `${textbookId}-v${indexVersion}-c${globalChunkIdx}`,
        textbookId,
        indexVersion,
        chunkIndex: globalChunkIdx,
        module: seg.module,
        chapterNumber: seg.chapterNumber,
        chapterTitle: seg.chapterTitle,
        sectionNumber: seg.sectionNumber,
        sectionTitle: seg.sectionTitle,
        topic: seg.sectionTitle || seg.chapterTitle,
        chunkKind: seg.chunkKind,
        pdfPageStart: pdfStart,
        pdfPageEnd: pdfEnd,
        printedPageStart: printStart,
        printedPageEnd: printEnd,
        content: chunkText,
        keyTerms,
        tokenCount,
        createdAt: Date.now(),
      });

      globalChunkIdx++;
      prevOverlapTail = trimmed.length > OVERLAP_CHARS
        ? trimmed.slice(trimmed.length - OVERLAP_CHARS).replace(/^\S*\s+/, '')
        : trimmed;
    };

    for (const u of units) {
      if (currentText.length > 0 && currentText.length + u.text.length + 2 > TARGET_CHUNK_CHARS) {
        flushChunk();
        currentText = u.text;
        pdfStart = u.pdfPage;
        pdfEnd = u.pdfPage;
        printStart = u.printedPage;
        printEnd = u.printedPage;
      } else {
        if (!currentText) {
          pdfStart = u.pdfPage;
          printStart = u.printedPage;
        }
        currentText = currentText ? `${currentText}\n\n${u.text}` : u.text;
        pdfEnd = u.pdfPage;
        if (u.printedPage !== null) {
          if (printStart === null) printStart = u.printedPage;
          printEnd = u.printedPage;
        }
      }
    }

    if (currentText.trim()) {
      flushChunk();
    }
  }

  return chunks;
}

async function computeBatchEmbeddings(
  texts: string[],
  aiClient?: GoogleGenAI
): Promise<(number[] | null)[]> {
  if (!aiClient || !process.env.GEMINI_API_KEY || texts.length === 0) {
    return texts.map(() => null);
  }

  const results: (number[] | null)[] = new Array(texts.length).fill(null);
  const BATCH_SIZE = 25;

  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const slice = texts.slice(i, i + BATCH_SIZE);
    let embedded = false;
    for (let attempt = 1; attempt <= 3 && !embedded; attempt++) {
      try {
        const response = await aiClient.models.embedContent({
          model: 'gemini-embedding-2',
          contents: slice.map(text => ({
            role: 'user',
            parts: [{ text: text.slice(0, 3500) }],
          })),
        });
        const embs = response.embeddings || [];
        if (embs.length === slice.length) {
          for (let j = 0; j < slice.length; j++) {
            const vec = embs[j]?.values;
            if (Array.isArray(vec) && vec.length > 0) {
              results[i + j] = vec;
            }
          }
          embedded = true;
        } else {
          break;
        }
      } catch (err: any) {
        const msg = String(err?.message || err);
        if ((msg.includes('429') || msg.includes('503') || msg.includes('UNAVAILABLE')) && attempt < 3) {
          await new Promise(r => setTimeout(r, 1200 * attempt));
          continue;
        }
        console.error(`Batch embedding [${i}..${i + slice.length - 1}] failed:`, err?.message || err);
        break;
      }
    }
  }

  return results;
}

export async function buildVersionedIndexForTextbook(
  textbookId: TextbookId,
  totalPdfPages: number,
  aiClient?: GoogleGenAI
) {
  const book = getTextbookRecord(textbookId);
  if (!book) throw new Error(`Unknown textbook: ${textbookId}`);

  const newVersion = (book.activeIndexVersion || 0) + 1;
  const okPages = getSuccessfulPages(textbookId);
  const stats = getPageStats(textbookId);

  updateTextbookProgress(textbookId, {
    progressMessage: `Building semantic chunks & embeddings from ${okPages.length} extracted pages...`,
  });

  const draftChunks = buildSemanticChunksFromPages(textbookId, okPages, newVersion);

  try {
    const chunkTextsForEmbedding = draftChunks.map(
      c => `Chapter ${c.chapterNumber ?? ''} ${c.chapterTitle} | Section ${c.sectionNumber} ${c.sectionTitle}\n${c.content}`
    );
    const embeddings = await computeBatchEmbeddings(chunkTextsForEmbedding, aiClient);

    const completeChunks: IndexedChunkRecord[] = draftChunks.map((c, idx) => ({
      ...c,
      embedding: embeddings[idx] ?? null,
    }));

    insertChunksForVersion(completeChunks);

    const uniqueIndexedPages = new Set(okPages.map(p => p.pdfPageNumber)).size;
    activateIndexVersionAndCleanup(
      textbookId,
      newVersion,
      uniqueIndexedPages,
      completeChunks.length,
      totalPdfPages,
      stats.pagesOk,
      stats.pagesOcr,
      stats.pagesFailed
    );
  } catch (err: any) {
    deleteFailedDraftChunks(textbookId, newVersion);
    throw err;
  }
}

export async function ingestTextbookPdf(
  textbookId: TextbookId,
  filePath: string,
  originalFileName: string,
  aiClient?: GoogleGenAI
) {
  if (activeJobs.has(textbookId)) {
    throw new Error('Indexing is already running for this textbook.');
  }
  activeJobs.add(textbookId);

  try {
    if (!fs.existsSync(filePath)) {
      throw new Error(`PDF file not found at ${filePath}`);
    }

    const fileStats = fs.statSync(filePath);
    const pdfBytes = new Uint8Array(fs.readFileSync(filePath));
    const pdfDoc = await openPdfDocument(pdfBytes);
    const totalPages = Number(pdfDoc.numPages || 0);

    if (totalPages === 0) {
      throw new Error('Uploaded PDF contains 0 pages.');
    }

    updateTextbookProgress(textbookId, {
      filePath,
      fileName: originalFileName,
      fileSize: fileStats.size,
      totalPdfPages: totalPages,
      pagesExtracted: 0,
      pagesOcr: 0,
      pagesFailed: 0,
      currentPage: 0,
      indexStatus: 'processing',
      progressMessage: `Inspecting ${totalPages} pages...`,
      lastError: null,
    });

    // Quick margin pass across a spread of pages to detect repeated headers/footers & printed page offset
    const marginFreq = new Map<string, number>();
    const offsets: number[] = [];
    const sampleStep = totalPages > 60 ? Math.max(1, Math.floor(totalPages / 60)) : 1;

    for (let p = 1; p <= totalPages; p += sampleStep) {
      try {
        const raw = await extractRawPage(pdfDoc, p);
        raw.lines
          .filter(l => l.y >= raw.pageHeight * 0.90 || l.y <= raw.pageHeight * 0.10)
          .forEach(l => {
            const norm = normalizeHeaderDecoration(l.text);
            if (norm && l.text.length <= 95) {
              marginFreq.set(norm, (marginFreq.get(norm) || 0) + 1);
            }
          });
        const cand = extractMarginPageCandidate(raw.bottomMarginText) ?? extractMarginPageCandidate(raw.topMarginText);
        if (cand !== null && cand > 0 && cand <= totalPages) {
          offsets.push(p - cand);
        }
      } catch {
        // Ignore sampling errors; full page loop handles retries & errors
      }
    }

    const repeatedDecorations = new Set<string>();
    marginFreq.forEach((count, norm) => {
      if (count >= 3) repeatedDecorations.add(norm);
    });

    let verifiedOffset: number | null = null;
    if (offsets.length >= 3) {
      const offsetCounts = new Map<number, number>();
      for (const off of offsets) {
        offsetCounts.set(off, (offsetCounts.get(off) || 0) + 1);
      }
      let bestOff = offsets[0];
      let bestCount = 0;
      offsetCounts.forEach((cnt, off) => {
        if (cnt > bestCount) {
          bestCount = cnt;
          bestOff = off;
        }
      });
      if (bestCount >= Math.max(2, Math.floor(offsets.length * 0.4))) {
        verifiedOffset = bestOff;
      }
    }

    // Clear old page records only for THIS textbook before full re-extraction
    clearPagesForTextbook(textbookId);

    let currentChapter: { num: number | null; title: string } = { num: null, title: '' };
    let currentSection: { num: string; title: string } = { num: '', title: '' };

    // Extract EVERY page from 1 to totalPages — NO page cap
    for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
      const { record, nextChapter, nextSection } = await processSinglePage(
        pdfDoc,
        filePath,
        textbookId,
        pageNum,
        repeatedDecorations,
        verifiedOffset,
        currentChapter,
        currentSection,
        aiClient
      );
      currentChapter = nextChapter;
      currentSection = nextSection;
      upsertTextbookPage(record);

      if (pageNum % 10 === 0 || pageNum === totalPages) {
        const stats = getPageStats(textbookId);
        updateTextbookProgress(textbookId, {
          currentPage: pageNum,
          pagesExtracted: stats.pagesOk,
          pagesOcr: stats.pagesOcr,
          pagesFailed: stats.pagesFailed,
          progressMessage: `Extracting PDF pages: ${pageNum}/${totalPages}...`,
        });
      }
    }

    await buildVersionedIndexForTextbook(textbookId, totalPages, aiClient);
    await (pdfDoc as any).destroy?.();
  } catch (err: any) {
    const book = getTextbookRecord(textbookId);
    updateTextbookProgress(textbookId, {
      indexStatus: book && book.activeIndexVersion > 0 ? 'partial' : 'failed',
      lastError: err?.message || 'PDF ingestion failed',
      progressMessage: `Error: ${err?.message || 'PDF ingestion failed'}`,
    });
    throw err;
  } finally {
    activeJobs.delete(textbookId);
  }
}

export async function retryFailedPagesForTextbook(
  textbookId: TextbookId,
  aiClient?: GoogleGenAI
) {
  if (activeJobs.has(textbookId)) {
    throw new Error('Indexing is already running for this textbook.');
  }
  const book = getTextbookRecord(textbookId);
  if (!book || !book.filePath || !fs.existsSync(book.filePath)) {
    throw new Error('Original PDF file is not available on disk for retry.');
  }

  const failedPages = getFailedPages(textbookId);
  if (failedPages.length === 0) {
    return { retriedCount: 0, remainingFailed: 0 };
  }

  activeJobs.add(textbookId);
  try {
    updateTextbookProgress(textbookId, {
      indexStatus: 'processing',
      progressMessage: `Retrying ${failedPages.length} failed pages...`,
    });

    const pdfBytes = new Uint8Array(fs.readFileSync(book.filePath));
    const pdfDoc = await openPdfDocument(pdfBytes);

    for (const fp of failedPages) {
      const { record } = await processSinglePage(
        pdfDoc,
        book.filePath,
        textbookId,
        fp.pdfPageNumber,
        new Set(),
        null,
        { num: fp.chapterNumber, title: fp.chapterTitle },
        { num: fp.sectionNumber, title: fp.sectionTitle },
        aiClient
      );
      upsertTextbookPage(record);
    }

    await buildVersionedIndexForTextbook(textbookId, book.totalPdfPages || pdfDoc.numPages, aiClient);
    await (pdfDoc as any).destroy?.();
    const stats = getPageStats(textbookId);
    return { retriedCount: failedPages.length, remainingFailed: stats.pagesFailed };
  } finally {
    activeJobs.delete(textbookId);
  }
}
