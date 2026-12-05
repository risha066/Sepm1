import { useEffect, useId, useState } from 'react';
import mermaid from 'mermaid';
import { GitBranch } from 'lucide-react';

interface MermaidDiagramProps {
  chart: string;
  isDark?: boolean;
  caption?: string;
}

function sanitizeMermaidChart(raw: string): string {
  return raw
    .trim()
    .replace(/\r\n/g, '\n')
    .replace(/\[([^\]]*?[():/][^\]]*?)\]/g, (_m, inner) => {
      const cleaned = inner.replace(/"/g, "'");
      return `["${cleaned}"]`;
    });
}

export function MermaidDiagram({
  chart,
  isDark = true,
  caption = 'Simplified diagram grounded in textbook process flow.',
}: MermaidDiagramProps) {
  const uniqueId = useId().replace(/:/g, '_');
  const [svg, setSvg] = useState<string>('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;

    mermaid.initialize({
      startOnLoad: false,
      theme: 'base',
      securityLevel: 'loose',
      fontFamily: 'DM Sans, system-ui, sans-serif',
      themeVariables: isDark
        ? {
            primaryColor: '#1E293B',
            primaryTextColor: '#F8FAFC',
            primaryBorderColor: '#60A5FA',
            lineColor: '#8B5CF6',
            secondaryColor: '#0F172A',
            tertiaryColor: '#172554',
            edgeLabelBackground: '#0F172A',
            clusterBkg: '#0B132B',
            clusterBorder: '#3B82F6',
          }
        : {
            primaryColor: '#EFF6FF',
            primaryTextColor: '#0F172A',
            primaryBorderColor: '#3B82F6',
            lineColor: '#7C3AED',
            secondaryColor: '#F8FAFC',
            tertiaryColor: '#F5F3FF',
            edgeLabelBackground: '#FFFFFF',
            clusterBkg: '#F8FAFC',
            clusterBorder: '#93C5FD',
          },
      flowchart: {
        curve: 'basis',
        padding: 16,
        useMaxWidth: true,
        htmlLabels: true,
      },
    });

    async function renderDiagram() {
      const cleaned = chart.trim();
      if (!cleaned) {
        setFailed(true);
        return;
      }
      try {
        const id = `mermaid_${uniqueId}_${Date.now()}`;
        const result = await mermaid.render(id, cleaned);
        if (!cancelled) {
          setSvg(result.svg);
          setFailed(false);
        }
      } catch {
        try {
          const idRetry = `mermaid_retry_${uniqueId}_${Date.now()}`;
          const sanitized = sanitizeMermaidChart(cleaned);
          const result = await mermaid.render(idRetry, sanitized);
          if (!cancelled) {
            setSvg(result.svg);
            setFailed(false);
          }
        } catch {
          if (!cancelled) {
            setFailed(true);
          }
        }
      }
    }

    renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [chart, uniqueId, isDark]);

  if (failed) {
    const steps = chart
      .split('\n')
      .map(l => l.trim())
      .filter(
        l =>
          l &&
          !l.startsWith('graph ') &&
          !l.startsWith('flowchart ') &&
          !l.startsWith('sequenceDiagram') &&
          !l.startsWith('classDiagram') &&
          !l.startsWith('stateDiagram')
      )
      .map(l =>
        l
          .replace(/--?>|==>|-\.-?>/g, ' → ')
          .replace(/["[\]{}()]/g, '')
          .replace(/[A-Za-z0-9_]+:/g, '')
          .trim()
      )
      .filter(Boolean)
      .slice(0, 10);

    return (
      <div className="my-4 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
            <GitBranch size={14} />
            <span>Process Diagram</span>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">{caption}</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 py-1">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-800 dark:text-slate-100"
            >
              {step}
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="my-4 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/70 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-blue-600 dark:text-blue-400">
          <GitBranch size={14} />
          <span>Process Diagram</span>
        </div>
        <span className="text-xs text-slate-500 dark:text-slate-400">{caption}</span>
      </div>
      {svg ? (
        <div
          className="w-full overflow-x-auto flex justify-center py-2 [&_svg]:max-w-full [&_svg]:h-auto"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="py-5 text-center text-xs text-slate-500 dark:text-slate-400">
          Rendering diagram...
        </div>
      )}
    </div>
  );
}
