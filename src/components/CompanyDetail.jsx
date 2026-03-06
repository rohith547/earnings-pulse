import { X, TrendingUp, TrendingDown } from 'lucide-react';
import { useCompanyEarnings, useQuote } from '../lib/useEarningsData.js';
import { formatEPS, formatRevenue, formatTime } from '../lib/finnhub.js';
import BeatMissChart from './BeatMissChart.jsx';
import ReactionChart from './ReactionChart.jsx';

const BEAT_COLORS = {
  beat:     'text-emerald-400 bg-emerald-500/15',
  miss:     'text-red-400 bg-red-500/15',
  inline:   'text-slate-400 bg-slate-500/10',
  upcoming: 'text-slate-500 bg-white/5',
};

export default function CompanyDetail({ item, onClose }) {
  const { loading: histLoading, history } = useCompanyEarnings(item.symbol);
  const { loading: quoteLoading, quote } = useQuote(item.symbol);

  const bm = item.beatMiss || 'upcoming';
  const surprise = item.epsSurprise;

  return (
    <div className="fixed inset-0 z-30 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm"
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="bg-[#0b1120] border border-white/10 rounded-t-2xl sm:rounded-2xl w-full sm:max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5 sticky top-0 bg-[#0b1120] z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/8 flex items-center justify-center">
              <span className="text-sm font-bold text-white">{item.symbol?.slice(0, 4)}</span>
            </div>
            <div>
              <h3 className="text-white font-bold">{item.symbol}</h3>
              <p className="text-xs text-slate-500">{item.date} · {formatTime(item.hour)}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors">
            <X size={14} className="text-slate-400" />
          </button>
        </div>

        <div className="px-5 py-4 space-y-5">
          {/* Current quote */}
          {quote && !quoteLoading && (
            <div className="flex items-center gap-4 p-3 bg-white/3 rounded-xl border border-white/5">
              <div>
                <span className="text-2xl font-bold text-white">${quote.c?.toFixed(2)}</span>
              </div>
              <div className={`flex items-center gap-1 text-sm font-medium ${(quote.dp ?? 0) >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                {(quote.dp ?? 0) >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                {(quote.dp ?? 0) >= 0 ? '+' : ''}{quote.dp?.toFixed(2)}%
              </div>
              <div className="ml-auto text-xs text-slate-500">
                H: ${quote.h?.toFixed(2)} · L: ${quote.l?.toFixed(2)}
              </div>
            </div>
          )}

          {/* This quarter's EPS details */}
          <div>
            <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">This Quarter</h4>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 bg-white/3 border border-white/5 rounded-xl">
                <div className="text-xs text-slate-500 mb-1">EPS Est</div>
                <div className="text-white font-mono text-sm">{formatEPS(item.epsEstimate)}</div>
              </div>
              <div className="p-3 bg-white/3 border border-white/5 rounded-xl">
                <div className="text-xs text-slate-500 mb-1">EPS Actual</div>
                <div className="text-white font-mono text-sm font-semibold">{formatEPS(item.epsActual)}</div>
              </div>
              {surprise && (
                <div className={`p-3 border rounded-xl ${BEAT_COLORS[bm]}`}>
                  <div className="text-xs opacity-70 mb-1">Surprise</div>
                  <div className="font-semibold text-sm">
                    {surprise.pct >= 0 ? '+' : ''}{surprise.pct}%
                  </div>
                </div>
              )}
              <div className={`p-3 border rounded-xl ${BEAT_COLORS[bm]}`}>
                <div className="text-xs opacity-70 mb-1">Result</div>
                <div className="font-semibold text-sm capitalize">{bm}</div>
              </div>
            </div>
          </div>

          {/* Revenue */}
          {(item.revenueActual || item.revenueEstimate) && (
            <div>
              <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">Revenue</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-white/3 border border-white/5 rounded-xl">
                  <div className="text-xs text-slate-500 mb-1">Est Revenue</div>
                  <div className="text-white font-mono text-sm">{formatRevenue(item.revenueEstimate)}</div>
                </div>
                <div className="p-3 bg-white/3 border border-white/5 rounded-xl">
                  <div className="text-xs text-slate-500 mb-1">Actual Revenue</div>
                  <div className="text-white font-mono text-sm font-semibold">{formatRevenue(item.revenueActual)}</div>
                </div>
              </div>
            </div>
          )}

          {/* Historical EPS chart */}
          <div>
            <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">
              EPS History
            </h4>
            <BeatMissChart history={history} loading={histLoading} />
          </div>

          {/* EPS Surprise chart */}
          {history?.some(h => h.surprisePct != null) && (
            <div>
              <h4 className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-3">
                EPS Surprise History
              </h4>
              <ReactionChart history={history} loading={histLoading} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
