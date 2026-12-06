export type ExamWeightage = 'academic' | '2_marks' | '5_marks' | '10_marks';

export interface VerifiedSource {
  id: string;
  sourceOrigin: 'pdf_index' | 'curated_baseline';
  textbookId: 'pressman-7e' | 'hughes-6e';
  module: number;
  moduleTitle: string;
  textbook: string;
  author: string;
  edition: string;
  chapter: number | null;
  chapterTitle: string;
  section: string;
  sectionTitle: string;
  topic: string;
  pdfPage: string | null;
  printPage: string | null;
  pdfPageStart: number | null;
  pdfPageEnd: number | null;
  printPageStart: number | null;
  printPageEnd: number | null;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  sources?: VerifiedSource[];
  timestamp: string;
  format?: string;
  module?: number;
  outOfScope?: boolean;
  ambiguous?: boolean;
}

export interface ConversationSummary {
  id: string;
  title: string;
  firstQuestion: string;
  createdAt: number;
  updatedAt: number;
  messageCount: number;
  lastMessagePreview: string;
}

export interface ConversationDetail {
  id: string;
  title: string;
  firstQuestion: string;
  createdAt: number;
  updatedAt: number;
  messages: ChatMessage[];
}

export interface SyllabusModule {
  id: number;
  title: string;
  description: string;
  textbook: string;
  chapters: string;
}

export interface Bcs501PyqItem {
  id: string;
  module: 1 | 2 | 3 | 4 | 5;
  moduleLabel: string;
  topic: string;
  question: string;
  marks: 2 | 5 | 10;
  answerFormat: '2_marks' | '5_marks' | '10_marks';
  paperTag: string;
}

export interface TextbookCoverage {
  id: 'pressman-7e' | 'hughes-6e';
  title: string;
  author: string;
  edition: string;
  totalPdfPages: number;
  pagesIndexed: number;
  totalChunks: number;
  indexStatus: string;
  progressMessage: string;
  completionPercent: number;
}
