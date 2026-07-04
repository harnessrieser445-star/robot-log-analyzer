interface TimelineItem {
  time: string;
  line_no: number;
  event: string;
  severity: string;
  category: string;
  raw: string;
}

interface Props {
  items: TimelineItem[];
}

const SEVERITY_ICONS: Record<string, string> = {
  critical: '🔴',
  warning: '🟡',
  info: '🔵',
};

export default function Timeline({ items }: Props) {
  if (!items.length) return null;

  return (
    <section>
      <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">Timeline</h2>
      <div className="space-y-0">
        {items.slice(0, 30).map((item, i) => (
          <div key={i} className="flex gap-4 items-start py-3 border-l-2 border-gray-100 pl-4 -ml-px">
            <span className="text-xs font-mono text-gray-400 whitespace-nowrap min-w-[60px]">
              {item.time}
            </span>
            <span className="text-xs mr-1">{SEVERITY_ICONS[item.severity] || '⚪'}</span>
            <div>
              <span className="text-sm text-gray-900">{item.event}</span>
              <span className="text-xs text-gray-400 ml-2">[{item.category}]</span>
            </div>
          </div>
        ))}
        {items.length > 30 && (
          <p className="text-xs text-gray-400 pl-8 py-2">
            ... and {items.length - 30} more events
          </p>
        )}
      </div>
    </section>
  );
}
