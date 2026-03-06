import { AlertCircle, RefreshCw } from 'lucide-react';

export default function ErrorBanner({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3">
      <div className="flex items-center justify-between bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3">
        <div className="flex items-center gap-2 text-red-400 text-sm">
          <AlertCircle size={14} />
          <span>Failed to load earnings data: {error}</span>
        </div>
        <button
          onClick={onRetry}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-500/20 text-red-300 text-xs hover:bg-red-500/30 transition-colors"
        >
          <RefreshCw size={11} /> Retry
        </button>
      </div>
    </div>
  );
}
