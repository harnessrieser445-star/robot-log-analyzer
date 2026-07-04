import type { AnalysisData } from '../App';
import Dashboard from './Dashboard';
import ErrorTrend from './ErrorTrend';
import Timeline from './Timeline';
import AISummary from './AISummary';
import LogViewer from './LogViewer';
import RuleManager from './RuleManager';
import Export from './Export';

interface Props {
  data: AnalysisData;
}

export default function Results({ data }: Props) {
  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-green-400" />
        <span className="text-sm font-medium text-green-600">Analysis Finished</span>
        <span className="text-xs text-gray-400 ml-auto">{data.filename}</span>
      </div>

      <Dashboard stats={data.stats} health={data.health} />

      <ErrorTrend stats={data.stats} />

      <Timeline items={data.timeline} />

      <AISummary aiResult={data.ai_result} />

      <LogViewer groups={data.groups} timeline={data.timeline} />

      <RuleManager />

      <Export analysisId={data.analysis_id} />
    </div>
  );
}
