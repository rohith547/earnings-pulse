import { useState, useEffect, useCallback, useRef } from 'react';
import { enrichEarnings, calcWeekStats, getWeekDates } from './finnhub.js';

const BASE = '/api/finnhub';

async function apiFetch(params) {
  const qs = new URLSearchParams(params);
  const res = await fetch(`${BASE}?${qs}`);
  if (!res.ok) throw new Error(`API ${res.status}`);
  return res.json();
}

// ---- Earnings calendar for a date range ----
export function useCalendar(weekOffset) {
  const [state, setState] = useState({ loading: true, earnings: [], stats: null, error: null });
  const weekRef = useRef(null);

  const load = useCallback(async (offset) => {
    setState(s => ({ ...s, loading: true, error: null }));
    try {
      const week = getWeekDates(offset);
      weekRef.current = week;
      const data = await apiFetch({ type: 'calendar', from: week.from, to: week.to });
      const raw = data.earningsCalendar || [];
      const earnings = raw.map(enrichEarnings).sort((a, b) => {
        // Sort by date, then by time (bmo first)
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        const order = { bmo: 0, dmh: 1, amc: 2 };
        return (order[a.hour] ?? 3) - (order[b.hour] ?? 3);
      });
      const stats = calcWeekStats(earnings);
      setState({ loading: false, earnings, stats, error: null });
    } catch (e) {
      setState(s => ({ ...s, loading: false, error: e.message }));
    }
  }, []);

  useEffect(() => { load(weekOffset); }, [weekOffset, load]);

  return { ...state, week: weekRef.current || getWeekDates(weekOffset), reload: () => load(weekOffset) };
}

// ---- Company earnings history (for detail panel) ----
export function useCompanyEarnings(symbol) {
  const [state, setState] = useState({ loading: false, history: [], error: null });

  useEffect(() => {
    if (!symbol) return;
    setState({ loading: true, history: [], error: null });
    apiFetch({ type: 'earnings', symbol })
      .then(data => {
        const history = (data || [])
          .filter(d => d.actual != null)
          .map(d => ({
            period: d.period,
            quarter: `Q${d.quarter} ${d.year}`,
            actual: d.actual,
            estimate: d.estimate,
            surprise: d.surprise,
            surprisePct: d.surprisePercent,
          }))
          .reverse(); // chronological order
        setState({ loading: false, history, error: null });
      })
      .catch(e => setState({ loading: false, history: [], error: e.message }));
  }, [symbol]);

  return state;
}

// ---- Current stock quote ----
export function useQuote(symbol) {
  const [state, setState] = useState({ loading: false, quote: null, error: null });

  useEffect(() => {
    if (!symbol) return;
    setState({ loading: true, quote: null, error: null });
    apiFetch({ type: 'quote', symbol })
      .then(quote => setState({ loading: false, quote, error: null }))
      .catch(e => setState({ loading: false, quote: null, error: e.message }));
  }, [symbol]);

  return state;
}

// ---- Price candle for reaction calc ----
export function useCandle(symbol, from, to) {
  const [state, setState] = useState({ loading: false, candles: null, error: null });

  useEffect(() => {
    if (!symbol || !from || !to) return;
    setState({ loading: true, candles: null, error: null });
    apiFetch({ type: 'candle', symbol, from, to, resolution: 'D' })
      .then(candles => setState({ loading: false, candles, error: null }))
      .catch(e => setState({ loading: false, candles: null, error: e.message }));
  }, [symbol, from, to]);

  return state;
}
