interface Props {
  stats: { total: number; by_severity: Record<string, number>; by_category: Record<string, number> };
  health: { score: number; status: string };
}

const STATUS_COLORS: Record<string, string> = {
  GOOD: 'text-green-600 bg-green-50',
  FAIR: 'text-yellow-600 bg-yellow-50',
  POOR: 'text-red-600 bg-red-50',
};

export default function Dashboard({ stats, health }: Props) {
  const critical = stats.by_severity?.critical || 0;
  const warning = stats.by_severity?.warning || 0;
  const info = stats.by_severity?.info || 0;

  return (
    <section>
      <h2 className="text-xs font-medium text-gray-400 uppercase tracking-wider mb-4">Overview</h2>
      <div className="grid grid-cols-4 gap-4">
        <StatCard label="ERROR" value={critical} color="text-red-600" bg="bg-red-50" />
        <StatCard label="WARNING" value={warning} color="text-amber-600" bg="bg-amber-50" />
        <StatCard label="INFO" value={info} color="text-blue-600" bg="bg-blue-50" />
        <div className="bg-gray-50 rounded-xl p-5 flex flex-col justify-between">
          <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">
            AI Health Score
          </span>
          <div>
            <span className="text-4xl font-bold text-gray-900">{health.score}</span>
            <span className="text-gray-400 text-lg">/100</span>
          </div>
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full inline-block w-fit ${STATUS_COLORS[health.status] || ''}`}>
            {health.status === 'GOOD' ? '🟢' : health.status === 'FAIR' ? '🟡' : '🔴'} {health.status}
          </span>
        </div>
      </div>
    </section>
  );
}

function StatCard({ label, value, color, bg }: { label: string; value: number; color: string; bg: string }) {
  return (
    <div className={`${bg} rounded-xl p-5`}>
      <span className="text-xs font-medium text-gray-400 uppercase tracking-wider">{label}</span>
      <div className={`text-4xl font-bold mt-2 ${color}`}>{value}</div>
    </div>
  );
}
