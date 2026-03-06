import { formatTime, formatEPS, formatRevenue, formatSurprisePct } from '../lib/finnhub.js';
import { ChevronRight } from 'lucide-react';

const BEAT_STYLES = {
  beat:     { bg: 'bg-emerald-500/15 border-emerald-500/30', badge: 'bg-emerald-500/20 text-emerald-400', label: 'Beat' },
  miss:     { bg: 'bg-red-500/15 border-red-500/30',         badge: 'bg-red-500/20 text-red-400',         label: 'Miss' },
  inline:   { bg: 'bg-slate-500/10 border-slate-500/20',     badge: 'bg-slate-500/20 text-slate-400',     label: '≈ In-Line' },
  upcoming: { bg: 'bg-white/3 border-white/5',               badge: 'bg-white/10 text-slate-400',         label: 'Upcoming' },
};

export default function EarningsRow({ item, onClick, isSelected }) {
  const s = BEAT_STYLES[item.beatMiss] || BEAT_STYLES.upcoming;
  const timeLabel = formatTime(item.hour);
  const surprise = item.epsSurprise;

  return (
    <button
      onClick={() => onClick(item)}
      className={`w-full text-left border rounded-xl px-4 py-3 transition-all hover:border-white/20 hover:bg-white/5 ${s.bg} ${isSelected ? 'ring-1 ring-emerald-500/40' : ''}`}
    >
      <div className="flex items-center justify-between gap-3 flex-wrap sm:flex-nowrap">
        {/* Left: symbol + name + time */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-white/8 flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-white">{item.symbol?.slice(0, 3)}</span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-white font-semibold text-sm">{item.symbol}</span>
              {timeLabel && (
                <span className="text-xs px-1.5 py-0.5 rounded bg-white/8 text-slate-400">
                  {timeLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Middle: EPS est vs actual */}
        <div className="flex items-center gap-4 text-sm shrink-0">
          <div className="text-center hidden sm:block">
            <div className="text-xs text-slate-500 mb-0.5">Est EPS</div>
            <div className="text-slate-300 font-mono text-xs">{formatEPS(item.epsEstimate)}</div>
          </div>
          {!item.isUpcoming && (
            <div className="text-center">
              <div className="text-xs text-slate-500 mb-0.5">Actual</div>
              <div className="text-white font-mono text-xs font-semibold">{formatEPS(item.epsActual)}</div>
            </div>
          )}
        </div>

        {/* Right: beat/miss badge + surprise */}
        <div className="flex items-center gap-2 shrink-0">
          {surprise && (
            <span className={`text-xs font-semibold ${surprise.pct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {formatSurprisePct(surprise.pct)}
            </span>
          )}
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${s.badge}`}>
            {s.label}
          </span>
          <ChevronRight size={13} className="text-slate-600" />
        </div>
      </div>
    </button>
  );
}
