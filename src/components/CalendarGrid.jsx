import { groupByDay } from '../lib/finnhub.js';
import EarningsRow from './EarningsRow.jsx';
import { toISODate } from '../lib/finnhub.js';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

function Skeleton() {
  return (
    <div className="space-y-2">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="h-14 rounded-xl bg-white/5 skeleton" />
      ))}
    </div>
  );
}

export default function CalendarGrid({ earnings, week, loading, selectedSymbol, onSelect }) {
  const byDay = groupByDay(earnings);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-6">
        {DAYS.map(d => (
          <div key={d}>
            <div className="h-4 w-16 rounded bg-white/5 skeleton mb-2" />
            <Skeleton />
          </div>
        ))}
      </div>
    );
  }

  if (!week) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 space-y-5">
      {week.days.map((date, i) => {
        const key = toISODate(date);
        const items = byDay[key] || [];
        const dayName = DAYS[i];
        const isToday = key === toISODate(new Date());

        return (
          <div key={key}>
            <div className="flex items-center gap-2 mb-2">
              <span className={`text-sm font-semibold ${isToday ? 'text-emerald-400' : 'text-slate-400'}`}>
                {dayName}
              </span>
              <span className={`text-xs ${isToday ? 'text-emerald-500/60' : 'text-slate-600'}`}>
                {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
              </span>
              {isToday && (
                <span className="text-xs px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">Today</span>
              )}
              <span className="text-xs text-slate-600">
                {items.length > 0 ? `${items.length} reporting` : ''}
              </span>
            </div>

            {items.length === 0 ? (
              <div className="text-slate-700 text-xs px-2 py-3 border border-white/3 rounded-xl text-center">
                No earnings scheduled
              </div>
            ) : (
              <div className="space-y-1.5">
                {items.map(item => (
                  <EarningsRow
                    key={`${item.symbol}-${item.date}`}
                    item={item}
                    onClick={onSelect}
                    isSelected={selectedSymbol === item.symbol}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
