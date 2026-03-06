import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function WeekSelector({ weekOffset, onChange }) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => onChange(weekOffset - 1)}
        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
      >
        <ChevronLeft size={14} />
      </button>

      <button
        onClick={() => onChange(0)}
        disabled={weekOffset === 0}
        className="px-3 py-1 rounded-lg text-xs font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed bg-white/5 hover:bg-white/10 text-slate-300"
      >
        This Week
      </button>

      <button
        onClick={() => onChange(weekOffset + 1)}
        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 transition-colors"
      >
        <ChevronRight size={14} />
      </button>

      {weekOffset !== 0 && (
        <span className="text-xs text-slate-500">
          {weekOffset > 0 ? `+${weekOffset}w` : `${weekOffset}w`}
        </span>
      )}
    </div>
  );
}
