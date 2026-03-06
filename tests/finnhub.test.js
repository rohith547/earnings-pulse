// Unit tests for Finnhub data transforms
// Run with: node tests/finnhub.test.js

import {
  getBeatMiss,
  getEPSSurprise,
  getRevSurprise,
  groupByDay,
  enrichEarnings,
  calcWeekStats,
  formatRevenue,
  formatEPS,
  formatTime,
  getWeekDates,
  toISODate,
  calcPriceReaction,
} from '../src/lib/finnhub.js';

let passed = 0;
let failed = 0;

function test(name, fn) {
  try { fn(); console.log(`  ✅ ${name}`); passed++; }
  catch (e) { console.log(`  ❌ ${name}: ${e.message}`); failed++; }
}
function assert(cond, msg) { if (!cond) throw new Error(msg || 'Assertion failed'); }
function assertEq(a, b) { if (a !== b) throw new Error(`Expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); }

console.log('\n📋 Finnhub Transform Tests\n');

// ---- getBeatMiss ----
test('beat: actual > estimate', () => assertEq(getBeatMiss(1.25, 1.10), 'beat'));
test('miss: actual < estimate', () => assertEq(getBeatMiss(0.95, 1.10), 'miss'));
test('inline: within $0.005', () => assertEq(getBeatMiss(1.10, 1.103), 'inline'));
test('upcoming: null actual', () => assertEq(getBeatMiss(null, 1.10), 'upcoming'));
test('upcoming: empty string actual', () => assertEq(getBeatMiss('', 1.10), 'upcoming'));
test('beat: negative EPS but beats', () => assertEq(getBeatMiss(-0.50, -0.75), 'beat'));
test('miss: negative EPS and misses', () => assertEq(getBeatMiss(-1.00, -0.50), 'miss'));

// ---- getEPSSurprise ----
test('surprise: positive', () => {
  const s = getEPSSurprise(1.25, 1.00);
  assert(s.value === 0.25, `value: ${s.value}`);
  assert(s.pct === 25, `pct: ${s.pct}`);
});
test('surprise: negative', () => {
  const s = getEPSSurprise(0.80, 1.00);
  assert(s.value === -0.2, `value: ${s.value}`);
  assert(s.pct === -20, `pct: ${s.pct}`);
});
test('surprise: null when estimate=0', () => {
  assert(getEPSSurprise(1.0, 0) === null, 'should be null');
});
test('surprise: null when missing data', () => {
  assert(getEPSSurprise(null, 1.0) === null, 'should be null');
});

// ---- getRevSurprise ----
test('revSurprise: beat', () => {
  const s = getRevSurprise(1.1e9, 1.0e9);
  assert(s.pct === 10.0, `pct: ${s.pct}`);
});
test('revSurprise: null when missing', () => {
  assert(getRevSurprise(null, 1.0e9) === null, 'should be null');
});

// ---- groupByDay ----
test('groupByDay: groups correctly', () => {
  const items = [
    { date: '2025-07-15', symbol: 'A' },
    { date: '2025-07-15', symbol: 'B' },
    { date: '2025-07-16', symbol: 'C' },
  ];
  const g = groupByDay(items);
  assert(g['2025-07-15'].length === 2, 'day 15 should have 2');
  assert(g['2025-07-16'].length === 1, 'day 16 should have 1');
});

// ---- enrichEarnings ----
test('enrichEarnings: adds beatMiss, epsSurprise', () => {
  const item = { symbol: 'AAPL', date: '2025-07-15', hour: 'amc', epsActual: 1.30, epsEstimate: 1.10 };
  const e = enrichEarnings(item);
  assertEq(e.beatMiss, 'beat');
  assert(e.epsSurprise.pct > 0, 'should have positive surprise');
  assertEq(e.isUpcoming, false);
});
test('enrichEarnings: upcoming when no actual', () => {
  const item = { symbol: 'MSFT', date: '2025-08-01', hour: 'bmo', epsEstimate: 2.00 };
  const e = enrichEarnings(item);
  assertEq(e.beatMiss, 'upcoming');
  assertEq(e.isUpcoming, true);
  assert(e.epsSurprise === null, 'no surprise yet');
});

// ---- calcWeekStats ----
test('calcWeekStats: correct beat rate', () => {
  const items = [
    { beatMiss: 'beat', isUpcoming: false },
    { beatMiss: 'beat', isUpcoming: false },
    { beatMiss: 'miss', isUpcoming: false },
    { beatMiss: 'upcoming', isUpcoming: true },
  ];
  const s = calcWeekStats(items);
  assertEq(s.total, 4);
  assertEq(s.beats, 2);
  assertEq(s.misses, 1);
  assertEq(s.upcoming, 1);
  assertEq(s.beatRate, 67); // 2/3 = 66.7 → rounds to 67
});
test('calcWeekStats: null beat rate when no reported', () => {
  const s = calcWeekStats([{ beatMiss: 'upcoming', isUpcoming: true }]);
  assert(s.beatRate === null, 'should be null');
});

// ---- Formatting ----
test('formatRevenue: billions', () => {
  assertEq(formatRevenue(1.5e9), '$1.50B');
});
test('formatRevenue: millions', () => {
  assertEq(formatRevenue(500e6), '$500.0M');
});
test('formatRevenue: null', () => {
  assertEq(formatRevenue(null), '—');
});
test('formatEPS: positive', () => {
  assertEq(formatEPS(1.25), '+$1.25');
});
test('formatEPS: negative', () => {
  assertEq(formatEPS(-0.50), '$-0.50'); // negative numbers don't get + prefix
});
test('formatEPS: null', () => {
  assertEq(formatEPS(null), '—');
});
test('formatTime: bmo', () => assertEq(formatTime('bmo'), 'Pre-Market'));
test('formatTime: amc', () => assertEq(formatTime('amc'), 'After Close'));
test('formatTime: empty', () => assertEq(formatTime(''), ''));

// ---- getWeekDates ----
test('getWeekDates: returns 5 days', () => {
  const w = getWeekDates(0);
  assert(w.days.length === 5, `expected 5 days, got ${w.days.length}`);
});
test('getWeekDates: Mon-Fri order', () => {
  const w = getWeekDates(0);
  for (let i = 0; i < w.days.length - 1; i++) {
    assert(w.days[i + 1] > w.days[i], 'days not in order');
  }
  // Mon=1, Tue=2, Wed=3, Thu=4, Fri=5
  assert(w.days[0].getDay() === 1, `First day should be Mon, got ${w.days[0].getDay()}`);
  assert(w.days[4].getDay() === 5, `Last day should be Fri, got ${w.days[4].getDay()}`);
});
test('getWeekDates offset: +1 is next week', () => {
  const w0 = getWeekDates(0);
  const w1 = getWeekDates(1);
  const diff = (new Date(w1.from) - new Date(w0.from)) / (1000 * 86400);
  assertEq(diff, 7);
});
test('toISODate: correct format', () => {
  const d = new Date('2025-07-15T12:00:00Z');
  const iso = toISODate(d);
  assert(iso.startsWith('2025-07-15'), `got: ${iso}`);
});

// ---- calcPriceReaction ----
test('calcPriceReaction: computes reaction for amc', () => {
  const candles = {
    s: 'ok',
    t: [
      new Date('2025-07-14').getTime() / 1000,
      new Date('2025-07-15').getTime() / 1000,
      new Date('2025-07-16').getTime() / 1000,
    ],
    c: [100, 105, 115],
  };
  const reaction = calcPriceReaction(candles, '2025-07-15', 'amc');
  assert(Math.abs(reaction - 9.52) < 0.1, `Expected ~9.52%, got ${reaction}`);
});
test('calcPriceReaction: returns null for no-ok status', () => {
  const candles = { s: 'no_data', t: [], c: [] };
  assert(calcPriceReaction(candles, '2025-07-15', 'amc') === null, 'should be null');
});

// ---- Format edge case ----
test('getBeatMiss: handles NaN strings', () => {
  assertEq(getBeatMiss('N/A', 1.0), 'upcoming');
});

console.log(`\n${passed + failed} tests · ${passed} passed · ${failed} failed\n`);
if (failed > 0) process.exit(1);
