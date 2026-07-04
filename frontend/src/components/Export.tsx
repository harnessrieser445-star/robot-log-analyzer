import { useState } from 'react';
import { FileJson, FileText } from 'lucide-react';

interface Props {
  analysisId: string;
}

export default function Export({ analysisId }: Props) {
  const [downloading, setDownloading] = useState<string | null>(null);

  const handleExport = async (format: string) => {
    setDownloading(format);
    try {
      const res = await fetch(`/api/export/${analysisId}?format=${format}`);
      if (format === 'json') {
        const data = await res.json();
        downloadFile(JSON.stringify(data, null, 2), `report_${analysisId}.json`, 'application/json');
      } else if (format === 'markdown') {
        const data = await res.json();
        downloadFile(data.content, `report_${analysisId}.md`, 'text/markdown');
      }
    } finally {
      setDownloading(null);
    }
  };

  const downloadFile = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section>
      <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">Export</h2>
      <div className="flex gap-2">
        <button
          onClick={() => handleExport('json')}
          disabled={!!downloading}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          <FileJson className="w-4 h-4" />
          {downloading === 'json' ? 'Exporting...' : 'JSON'}
        </button>
        <button
          onClick={() => handleExport('markdown')}
          disabled={!!downloading}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
        >
          <FileText className="w-4 h-4" />
          {downloading === 'markdown' ? 'Exporting...' : 'Markdown'}
        </button>
      </div>
    </section>
  );
}
