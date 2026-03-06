/**
 * Finnhub data transforms & helpers for Earnings Pulse
 */

// ---- Date helpers ----

/** Returns ISO date string YYYY-MM-DD for a Date object */
export function toISODate(d) {
  return d.toISOString().split('T')[0];
}

/** Returns Date objects for Mon-Fri of a given week offset (0 = current week) */
export function getWeekDates(weekOffset = 0) {
  const now = new Date();
  const day = now.getDay(); // 0=Sun, 1=Mon...
  const mondayOffset = day === 0 ? -6 : 1 - day;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset + weekOffset * 7);
  monday.setHours(0, 0, 0, 0);

  const days = [];
  for (let i = 0; i < 5; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    days.push(d);
  }
  return {
    from: toISODate(days[0]),
    to: toISODate(days[4]),
    days,
    label: formatWeekLabel(days[0], days[4]),
  };
}

function formatWeekLabel(from, to) {
  const opts = { month: 'short', day: 'numeric' };
  return `${from.toLocaleDateString('en-US', opts)} – ${to.toLocaleDateString('en-US', opts)}`;
}

// ---- Beat/Miss logic ----

/** Returns 'beat' | 'miss' | 'inline' | 'upcoming' */
export function getBeatMiss(epsActual, epsEstimate) {
  if (epsActual == null || epsActual === '') return 'upcoming';
  const actual = parseFloat(epsActual);
  const est = parseFloat(epsEstimate);
  if (isNaN(actual) || isNaN(est)) return 'upcoming';
  const diff = actual - est;
  if (Math.abs(diff) < 0.005) return 'inline';
  return diff > 0 ? 'beat' : 'miss';
}

/** Returns { value, pct } EPS surprise — null if data missing */
export function getEPSSurprise(epsActual, epsEstimate) {
  const actual = parseFloat(epsActual);
  const est = parseFloat(epsEstimate);
  if (isNaN(actual) || isNaN(est) || est === 0) return null;
  return {
    value: +(actual - est).toFixed(3),
    pct: +((actual - est) / Math.abs(est) * 100).toFixed(1),
  };
}

/** Returns { value, pct } revenue surprise */
export function getRevSurprise(revActual, revEstimate) {
  const actual = parseFloat(revActual);
  const est = parseFloat(revEstimate);
  if (isNaN(actual) || isNaN(est) || est === 0) return null;
  return {
    value: +(actual - est),
    pct: +((actual - est) / Math.abs(est) * 100).toFixed(1),
  };
}

// ---- Calendar grouping ----

/** Groups flat earnings array into { 'YYYY-MM-DD': items[] } map */
export function groupByDay(earningsArray) {
  const map = {};
  for (const item of earningsArray) {
    const key = item.date;
    if (!map[key]) map[key] = [];
    map[key].push(item);
  }
  return map;
}

/** Enriches raw Finnhub calendar item with beat/miss + surprise fields */
export function enrichEarnings(item) {
  const beatMiss = getBeatMiss(item.epsActual, item.epsEstimate);
  const epsSurprise = getEPSSurprise(item.epsActual, item.epsEstimate);
  const revSurprise = getRevSurprise(item.revenueActual, item.revenueEstimate);
  return {
    ...item,
    beatMiss,
    epsSurprise,
    revSurprise,
    isUpcoming: beatMiss === 'upcoming',
  };
}

// ---- Stats aggregation ----

/** Computes summary stats from a week's earnings list */
export function calcWeekStats(earnings) {
  const withData = earnings.filter(e => e.beatMiss !== 'upcoming');
  const beats = withData.filter(e => e.beatMiss === 'beat').length;
  const misses = withData.filter(e => e.beatMiss === 'miss').length;
  const upcoming = earnings.filter(e => e.isUpcoming).length;
  const beatRate = withData.length > 0 ? Math.round(beats / withData.length * 100) : null;
  return { total: earnings.length, beats, misses, upcoming, reported: withData.length, beatRate };
}

// ---- Formatting helpers ----

export function formatRevenue(val) {
  if (val == null || isNaN(val)) return '—';
  const n = parseFloat(val);
  if (Math.abs(n) >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
  if (Math.abs(n) >= 1e6) return `$${(n / 1e6).toFixed(1)}M`;
  return `$${n.toFixed(0)}`;
}

export function formatEPS(val) {
  if (val == null || val === '' || isNaN(parseFloat(val))) return '—';
  const n = parseFloat(val);
  return (n >= 0 ? '+' : '') + `$${n.toFixed(2)}`;
}

export function formatTime(hour) {
  if (!hour) return '';
  if (hour === 'bmo') return 'Pre-Market';
  if (hour === 'amc') return 'After Close';
  if (hour === 'dmh') return 'Market Hours';
  return hour.toUpperCase();
}

export function formatSurprisePct(pct) {
  if (pct == null) return '';
  return (pct >= 0 ? '+' : '') + pct.toFixed(1) + '%';
}

// ---- Price reaction calculation ----

/** Given OHLCV candle data and earnings date, compute % price reaction */
export function calcPriceReaction(candles, earningsDate, hour) {
  if (!candles || !candles.t || candles.s !== 'ok') return null;
  const timestamps = candles.t;
  const closes = candles.c;

  const earningsTs = new Date(earningsDate).getTime() / 1000;
  // For BMO: reaction = earningsDay close vs prev day close
  // For AMC: reaction = next day close vs earningsDay close
  let beforeIdx = -1;
  let afterIdx = -1;

  for (let i = 0; i < timestamps.length; i++) {
    const t = timestamps[i];
    const tDate = new Date(t * 1000).toISOString().split('T')[0];
    if (tDate < earningsDate) beforeIdx = i;
    if (tDate === earningsDate) { beforeIdx = i; }
    if (tDate > earningsDate && afterIdx === -1) afterIdx = i;
  }

  if (beforeIdx === -1 || afterIdx === -1) return null;
  const before = closes[hour === 'bmo' ? beforeIdx - 1 : beforeIdx];
  const after = closes[afterIdx];
  if (!before || !after) return null;
  return +((after / before - 1) * 100).toFixed(2);
}
