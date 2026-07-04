import { useState } from 'react';

interface Props {
  groups: Record<string, any[]>;
  timeline: Array<{
    time: string;
    line_no: number;
    event: string;
    severity: string;
    category: string;
    raw: string;
  }>;
}

const SEVERITY_CONFIG: Record<string, { label: string; color: string; bg: string; dot: string }> = {
  critical: { label: 'ERROR', color: 'text-red-600', bg: 'bg-red-50', dot: 'bg-red-500' },
  warning: { label: 'WARNING', color: 'text-amber-600', bg: 'bg-amber-50', dot: 'bg-amber-500' },
  info: { label: 'INFO', color: 'text-blue-600', bg: 'bg-blue-50', dot: 'bg-blue-500' },
};

export default function LogViewer({ groups, timeline }: Props) {
  const [activeSeverity, setActiveSeverity] = useState<string>('critical');
  const [selectedLine, setSelectedLine] = useState<number | null>(null);

  const items = groups[activeSeverity] || [];
  const selected = selectedLine
    ? timeline.find((t) => t.line_no === selectedLine)
    : null;

  return (
    <section>
      <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">Log Viewer</h2>
      <div className="flex gap-4">
        {/* Left: Severity Tabs + List */}
        <div className="w-80 flex-shrink-0">
          <div className="flex gap-1 mb-3">
            {Object.entries(SEVERITY_CONFIG).map(([key, cfg]) => (
              <button
                key={key}
                onClick={() => setActiveSeverity(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
                  activeSeverity === key
                    ? `${cfg.bg} ${cfg.color}`
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {cfg.label} ({groups[key]?.length || 0})
              </button>
            ))}
          </div>
          <div className="border border-gray-100 rounded-lg divide-y divide-gray-100 max-h-[400px] overflow-y-auto">
            {items.slice(0, 100).map((item: any, i: number) => (
              <button
                key={i}
                onClick={() => setSelectedLine(item.line_no)}
                className={`w-full text-left px-3 py-2.5 text-xs transition-colors ${
                  selectedLine === item.line_no ? 'bg-gray-50' : 'hover:bg-gray-50/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-mono text-gray-400">L{item.line_no}</span>
                  <span className={`w-1.5 h-1.5 rounded-full ${SEVERITY_CONFIG[activeSeverity]?.dot}`} />
                  <span className="text-gray-700 truncate">{item.rule || item.event}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Detail */}
        <div className="flex-1 border border-gray-100 rounded-lg p-4 min-h-[400px] bg-gray-50/30">
          {selected ? (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-gray-400">
                  {selected.time || `Line ${selected.line_no}`}
                </span>
                <span className={`text-xs font-medium px-2 py-0.5 rounded ${
                  SEVERITY_CONFIG[selected.severity]?.bg
                } ${SEVERITY_CONFIG[selected.severity]?.color}`}>
                  {selected.severity?.toUpperCase()}
                </span>
              </div>
              <p className="text-sm text-gray-700">{selected.event}</p>
              <pre className="text-xs text-gray-500 font-mono bg-white rounded-lg p-3 border border-gray-100 whitespace-pre-wrap break-all">
                {selected.raw}
              </pre>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-sm text-gray-300">
              Select a log entry to view details
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
