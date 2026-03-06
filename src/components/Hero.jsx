import { TrendingUp, TrendingDown, Minus, Calendar } from 'lucide-react';

function StatCard({ value, label, color = 'slate', icon: Icon }) {
  const colors = {
    green: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    red: 'text-red-400 bg-red-500/10 border-red-500/20',
    amber: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    slate: 'text-slate-300 bg-white/5 border-white/10',
  };
  return (
    <div className={`flex-1 border rounded-xl px-4 py-3 flex flex-col gap-0.5 ${colors[color]}`}>
      <div className="flex items-center gap-1.5">
        {Icon && <Icon size={13} />}
        <span className="text-xl font-bold">{value ?? '—'}</span>
      </div>
      <span className="text-xs opacity-70">{label}</span>
    </div>
  );
}

function Skeleton({ className = '' }) {
  return <div className={`rounded-xl bg-white/5 skeleton ${className}`} />;
}

export default function Hero({ stats, weekLabel, loading }) {
  if (loading || !stats) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-2">
        <div className="flex gap-3">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-16 flex-1" />)}
        </div>
      </div>
    );
  }

  const beatRate = stats.beatRate != null ? `${stats.beatRate}%` : '—';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-2">
      <div className="mb-3">
        <h2 className="text-white font-semibold text-base">
          {weekLabel}
        </h2>
        <p className="text-slate-500 text-xs mt-0.5">
          {stats.reported > 0
            ? `${stats.reported} reported · ${stats.upcoming} upcoming`
            : `${stats.total} companies reporting`}
        </p>
      </div>
      <div className="flex gap-3 flex-wrap sm:flex-nowrap">
        <StatCard value={stats.total} label="Reporting" color="slate" icon={Calendar} />
        <StatCard value={stats.beats} label="Beats" color="green" icon={TrendingUp} />
        <StatCard value={stats.misses} label="Misses" color="red" icon={TrendingDown} />
        <StatCard value={beatRate} label="Beat Rate" color={stats.beatRate >= 70 ? 'green' : stats.beatRate < 50 ? 'red' : 'amber'} icon={Minus} />
      </div>
    </section>
  );
}
