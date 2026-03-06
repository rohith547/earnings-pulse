import { Search, X } from 'lucide-react';

export default function FilterBar({ filter, onFilterChange, search, onSearchChange }) {
  const filters = [
    { key: 'all', label: 'All' },
    { key: 'beat', label: '✅ Beat' },
    { key: 'miss', label: '❌ Miss' },
    { key: 'upcoming', label: '📅 Upcoming' },
    { key: 'bmo', label: '🌅 Pre-Market' },
    { key: 'amc', label: '🌆 After Close' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center gap-3 flex-wrap">
      {/* Search */}
      <div className="relative">
        <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-500" />
        <input
          type="text"
          value={search}
          onChange={e => onSearchChange(e.target.value)}
          placeholder="Search ticker…"
          className="pl-7 pr-7 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-white/20 w-36"
        />
        {search && (
          <button onClick={() => onSearchChange('')} className="absolute right-2 top-1/2 -translate-y-1/2">
            <X size={11} className="text-slate-500" />
          </button>
        )}
      </div>

      {/* Filter chips */}
      <div className="flex gap-1.5 flex-wrap">
        {filters.map(f => (
          <button
            key={f.key}
            onClick={() => onFilterChange(f.key)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors ${
              filter === f.key
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                : 'bg-white/5 text-slate-400 border border-white/5 hover:bg-white/10'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}
