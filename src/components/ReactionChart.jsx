import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell,
} from 'recharts';

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const val = payload[0]?.value;
  return (
    <div className="bg-[#0f1628] border border-white/10 rounded-xl px-3 py-2 text-xs shadow-xl">
      <p className="text-slate-400 mb-1">{label}</p>
      <p style={{ color: val >= 0 ? '#10b981' : '#ef4444' }}>
        Reaction: {val >= 0 ? '+' : ''}{val?.toFixed(2)}%
      </p>
    </div>
  );
};

export default function ReactionChart({ history, loading }) {
  if (loading) {
    return <div className="h-40 rounded-xl bg-white/5 skeleton" />;
  }

  const data = (history || []).filter(h => h.surprisePct != null).map(h => ({
    quarter: h.quarter,
    Surprise: +h.surprisePct?.toFixed(1),
  }));

  if (data.length === 0) {
    return (
      <div className="h-40 flex items-center justify-center text-slate-600 text-sm border border-white/5 rounded-xl">
        No EPS surprise data
      </div>
    );
  }

  return (
    <div>
      <p className="text-xs text-slate-500 mb-3">EPS Surprise % (last {data.length} quarters)</p>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={data} barCategoryGap="30%" margin={{ top: 4, right: 4, bottom: 4, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff08" vertical={false} />
          <XAxis dataKey="quarter" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false}
            tickFormatter={v => `${v}%`} width={38} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.04)' }} />
          <ReferenceLine y={0} stroke="#334155" />
          <Bar dataKey="Surprise" radius={[3, 3, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.Surprise >= 0 ? '#10b981' : '#ef4444'} fillOpacity={0.8} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
