import './index.css';
import { Analytics } from '@vercel/analytics/react';
import { useState, useMemo } from 'react';
import { useCalendar } from './lib/useEarningsData.js';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import WeekSelector from './components/WeekSelector.jsx';
import FilterBar from './components/FilterBar.jsx';
import CalendarGrid from './components/CalendarGrid.jsx';
import CompanyDetail from './components/CompanyDetail.jsx';
import ErrorBanner from './components/ErrorBanner.jsx';

export default function App() {
  const [weekOffset, setWeekOffset] = useState(0);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);

  const { loading, earnings, stats, week, error, reload } = useCalendar(weekOffset);

  const filtered = useMemo(() => {
    let result = earnings;
    if (search.trim()) {
      const q = search.toUpperCase().trim();
      result = result.filter(e => e.symbol?.toUpperCase().includes(q));
    }
    if (filter === 'beat') result = result.filter(e => e.beatMiss === 'beat');
    else if (filter === 'miss') result = result.filter(e => e.beatMiss === 'miss');
    else if (filter === 'upcoming') result = result.filter(e => e.beatMiss === 'upcoming');
    else if (filter === 'bmo') result = result.filter(e => e.hour === 'bmo');
    else if (filter === 'amc') result = result.filter(e => e.hour === 'amc');
    return result;
  }, [earnings, filter, search]);

  return (
    <div className="min-h-screen bg-[#060a14]">
      <Header loading={loading} onRefresh={reload} />
      <ErrorBanner error={error} onRetry={reload} />
      <Hero stats={stats} weekLabel={week?.label} loading={loading} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 pb-1 flex items-center justify-between flex-wrap gap-3">
        <WeekSelector weekOffset={weekOffset} onChange={offset => { setWeekOffset(offset); setSelectedItem(null); }} />
        <span className="text-xs text-slate-600">
          {filtered.length !== earnings.length
            ? `Showing ${filtered.length} of ${earnings.length}`
            : `${earnings.length} companies`}
        </span>
      </div>

      <FilterBar
        filter={filter} onFilterChange={f => { setFilter(f); setSelectedItem(null); }}
        search={search} onSearchChange={setSearch}
      />

      <CalendarGrid
        earnings={filtered}
        week={week}
        loading={loading}
        selectedSymbol={selectedItem?.symbol}
        onSelect={item => setSelectedItem(item?.symbol === selectedItem?.symbol ? null : item)}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pb-12 text-center text-xs text-slate-700 mt-4">
        Data: Finnhub · Real-time earnings calendar · EPS estimates and actuals
        <br />
        Not financial advice. For informational purposes only.
      </div>

      {selectedItem && (
        <CompanyDetail item={selectedItem} onClose={() => setSelectedItem(null)} />
      )}

      <Analytics />
    </div>
  );
}
