import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0f1628] border border-white/10 rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {p.value != null ? `$${p.value.toFixed(2)}` : '—'}
        </p>
      ))}
    </div>
  );
};

export default function BeatMissChart({ history, loading }) {
  if (loading) {
    return <div className="h-48 rounded-xl bg-white/5 skeleton" />;
  }
  if (!history || history.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-slate-600 text-sm border border-white/5 rounded-xl">
        No EPS history available
      </div>
    );
  }

  const data = history.map(h => ({
    quarter: h.quarter,
    Estimate: h.estimate,
    Actual: h.actual,
    beat: h.actual >= h.estimate,
  }));

  return (
    <div>
      <p className="text-xs text-slate-500 mb-3">EPS: Estimate vs Actual (last {data.length} quarters)</p>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} barCategoryGap="25%" margin={{ top: 4, right: 4, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
          <XAxis dataKey="quarter" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false}
            tickFormatter={v => `$${v.toFixed(2)}`} width={45} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
          <ReferenceLine y={0} stroke="#334155" />
          <Bar dataKey="Estimate" fill="#334155" radius={[3, 3, 0, 0]} />
          <Bar dataKey="Actual" radius={[3, 3, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.beat ? '#10b981' : '#ef4444'} fillOpacity={0.8} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <div className="flex gap-4 mt-2 text-xs text-slate-500 justify-center">
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-emerald-500 inline-block" /> Beat</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-red-500 inline-block" /> Miss</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-slate-600 inline-block" /> Estimate</span>
      </div>
    </div>
  );
}
