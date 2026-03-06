// Live API tests for deployed Earnings Pulse
// Run with: TEST_BASE_URL=https://pricedin-earnings.vercel.app node tests/api.test.js

const BASE = process.env.TEST_BASE_URL || 'https://pricedin-earnings.vercel.app';

let passed = 0;
let failed = 0;

async function test(name, fn) {
  try { await fn(); console.log(`  ✅ ${name}`); passed++; }
  catch (e) { console.log(`  ❌ ${name}: ${e.message}`); failed++; }
}

function assert(cond, msg) { if (!cond) throw new Error(msg || 'Assertion failed'); }

async function get(params) {
  const qs = new URLSearchParams(params);
  const res = await fetch(`${BASE}/api/finnhub?${qs}`, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

const today = new Date();
const from = today.toISOString().split('T')[0];
const futureDate = new Date(today.getTime() + 7 * 86400000).toISOString().split('T')[0];

console.log(`\n🌐 API Tests → ${BASE}\n`);

// Calendar tests
await test('calendar: returns earningsCalendar array', async () => {
  const data = await get({ type: 'calendar', from, to: futureDate });
  assert(Array.isArray(data.earningsCalendar), 'earningsCalendar not array');
});

await test('calendar: items have required fields', async () => {
  const data = await get({ type: 'calendar', from, to: futureDate });
  if (data.earningsCalendar.length === 0) return; // ok if no earnings this week
  const item = data.earningsCalendar[0];
  assert('symbol' in item, 'missing symbol');
  assert('date' in item, 'missing date');
  assert('hour' in item, 'missing hour');
  assert('epsEstimate' in item, 'missing epsEstimate');
});

await test('calendar: missing from/to returns 400', async () => {
  const res = await fetch(`${BASE}/api/finnhub?type=calendar`, { signal: AbortSignal.timeout(5000) });
  assert(res.status === 400, `Expected 400, got ${res.status}`);
});

// Earnings history tests  
await test('earnings: AAPL history returns array', async () => {
  const data = await get({ type: 'earnings', symbol: 'AAPL' });
  assert(Array.isArray(data), 'expected array');
  assert(data.length >= 4, `Expected >= 4 quarters, got ${data.length}`);
});

await test('earnings: AAPL has actual/estimate fields', async () => {
  const data = await get({ type: 'earnings', symbol: 'AAPL' });
  const item = data[0];
  assert('actual' in item, 'missing actual');
  assert('estimate' in item, 'missing estimate');
  assert('period' in item, 'missing period');
  assert('symbol' in item, 'missing symbol');
});

await test('earnings: missing symbol returns 400', async () => {
  const res = await fetch(`${BASE}/api/finnhub?type=earnings`, { signal: AbortSignal.timeout(5000) });
  assert(res.status === 400, `Expected 400, got ${res.status}`);
});

// Quote tests
await test('quote: MSFT returns current price', async () => {
  const data = await get({ type: 'quote', symbol: 'MSFT' });
  assert('c' in data, 'missing current price (c)');
  assert(data.c > 0, `Price should be positive: ${data.c}`);
});

await test('quote: has OHLC fields', async () => {
  const data = await get({ type: 'quote', symbol: 'AAPL' });
  assert('o' in data && 'h' in data && 'l' in data, 'missing OHLC');
  assert(data.h >= data.l, `High ${data.h} < Low ${data.l}`);
});

// Error tests
await test('unknown type returns 400', async () => {
  const res = await fetch(`${BASE}/api/finnhub?type=invalid`, { signal: AbortSignal.timeout(5000) });
  assert(res.status === 400, `Expected 400, got ${res.status}`);
});

await test('missing type returns 400', async () => {
  const res = await fetch(`${BASE}/api/finnhub`, { signal: AbortSignal.timeout(5000) });
  assert(res.status === 400, `Expected 400, got ${res.status}`);
});

// AAPL beat/miss sanity check (recent quarters should have data)
await test('AAPL: recent quarters have non-null actual EPS', async () => {
  const data = await get({ type: 'earnings', symbol: 'AAPL' });
  const recent = data.slice(0, 4);
  const withData = recent.filter(d => d.actual != null && d.actual !== 0);
  assert(withData.length >= 2, `Expected >= 2 quarters with data, got ${withData.length}`);
});

console.log(`\n${passed + failed} tests · ${passed} passed · ${failed} failed\n`);
if (failed > 0) process.exit(1);
