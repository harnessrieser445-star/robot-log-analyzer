import { useState, useRef } from 'react';
import { Upload as UploadIcon, FileText, Loader2 } from 'lucide-react';
import type { AnalysisData } from '../App';

interface Props {
  onAnalyzed: (data: AnalysisData) => void;
  loading: boolean;
  setLoading: (v: boolean) => void;
}

export default function Upload({ onAnalyzed, loading, setLoading }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [project, setProject] = useState('Delivery Robot');
  const [rosVersion, setRosVersion] = useState('Noetic');
  const [robotId, setRobotId] = useState('Robot-001');
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) setFile(f);
  };

  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    try {
      const form = new FormData();
      form.append('file', file);

      const uploadRes = await fetch('/api/upload', { method: 'POST', body: form });
      if (!uploadRes.ok) throw new Error('Upload failed: ' + uploadRes.status);
      const { analysis_id } = await uploadRes.json();

      const analyzeRes = await fetch(`/api/analyze/${analysis_id}?use_ai=true`, { method: 'POST' });
      if (!analyzeRes.ok) {
        const err = await analyzeRes.text();
        throw new Error(err || `API error ${analyzeRes.status}`);
      }
      const data = await analyzeRes.json();
      data.filename = file.name;
      onAnalyzed(data);
    } catch (e: any) {
      setError(e.message || 'Unknown error');
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto mt-16">
      {/* Upload Zone */}
      <div
        className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
          dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
        }`}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".log,.txt,.gz,.csv"
          className="hidden"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />
        {file ? (
          <div className="flex items-center justify-center gap-3 text-gray-700">
            <FileText className="w-5 h-5 text-blue-500" />
            <span className="font-medium">{file.name}</span>
            <span className="text-sm text-gray-400">
              ({(file.size / 1024).toFixed(1)} KB)
            </span>
          </div>
        ) : (
          <div>
            <UploadIcon className="w-10 h-10 mx-auto mb-3 text-gray-300" />
            <p className="text-gray-500 text-sm">Drop log file here or click to browse</p>
          </div>
        )}
      </div>

      {/* Project Info */}
      <div className="mt-8 space-y-4">
        <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">Project</h3>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Name</label>
            <input
              value={project}
              onChange={(e) => setProject(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">ROS Version</label>
            <input
              value={rosVersion}
              onChange={(e) => setRosVersion(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-400 mb-1">Robot ID</label>
            <input
              value={robotId}
              onChange={(e) => setRobotId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-400"
            />
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Analyze Button */}
      <button
        onClick={handleAnalyze}
        disabled={!file || loading}
        className="mt-8 w-full py-3 bg-gray-900 text-white rounded-xl font-medium text-sm hover:bg-gray-800 disabled:opacity-40 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
      >
        {loading && <Loader2 className="w-4 h-4 animate-spin" />}
        {loading ? 'Analyzing...' : 'Start Analysis'}
      </button>
    </div>
  );
}
