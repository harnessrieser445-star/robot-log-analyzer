interface Props {
  aiResult: { problem: string; reason: string; suggestion: string } | null;
}

export default function AISummary({ aiResult }: Props) {
  if (!aiResult) {
    return (
      <section>
        <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">AI Diagnosis</h2>
        <div className="bg-gray-50 rounded-xl p-6 text-center text-sm text-gray-400">
          AI analysis not available (API key required)
        </div>
      </section>
    );
  }

  return (
    <section>
      <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">AI Diagnosis</h2>
      <div className="bg-gray-50 rounded-xl p-6 space-y-4">
        <div>
          <span className="text-xs font-medium text-gray-400 uppercase">Problem</span>
          <p className="text-sm text-gray-900 mt-1">{aiResult.problem}</p>
        </div>
        <div>
          <span className="text-xs font-medium text-gray-400 uppercase">Possible Reason</span>
          <p className="text-sm text-gray-900 mt-1">{aiResult.reason}</p>
        </div>
        <div>
          <span className="text-xs font-medium text-gray-400 uppercase">Suggestion</span>
          <p className="text-sm text-gray-900 mt-1">{aiResult.suggestion}</p>
        </div>
      </div>
    </section>
  );
}
