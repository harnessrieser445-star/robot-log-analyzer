import { useState, useCallback } from 'react';
import Upload from './components/Upload';
import Results from './components/Results';

export interface AnalysisData {
  analysis_id: string;
  filename: string;
  total_lines: number;
  stats: {
    total: number;
    by_severity: Record<string, number>;
    by_category: Record<string, number>;
  };
  health: { score: number; status: string };
  groups: Record<string, any[]>;
  timeline: Array<{
    time: string;
    line_no: number;
    event: string;
    severity: string;
    category: string;
    raw: string;
  }>;
  ai_result: { problem: string; reason: string; suggestion: string } | null;
}

export default function App() {
  const [analysis, setAnalysis] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyzed = useCallback((data: AnalysisData) => {
    setAnalysis(data);
    setLoading(false);
  }, []);

  const handleReset = useCallback(() => {
    setAnalysis(null);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-lg font-semibold tracking-tight text-gray-900">
            Robot Log Analyzer
          </h1>
          {analysis && (
            <button
              onClick={handleReset}
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              ← New Analysis
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {!analysis ? (
          <Upload onAnalyzed={handleAnalyzed} loading={loading} setLoading={setLoading} />
        ) : (
          <Results data={analysis} />
        )}
      </main>
    </div>
  );
}
