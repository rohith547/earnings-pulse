// Finnhub API proxy — keeps API key server-side, adds CORS headers + caching
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');

  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'FINNHUB_API_KEY not configured' });

  const { type, symbol, from, to, resolution } = req.query;

  let url = '';
  let cacheSeconds = 3600; // 1 hour default

  try {
    switch (type) {
      case 'calendar': {
        if (!from || !to) return res.status(400).json({ error: 'from and to required' });
        const params = new URLSearchParams({ from, to, token: apiKey });
        url = `https://finnhub.io/api/v1/calendar/earnings?${params}`;
        cacheSeconds = 1800; // 30 min
        break;
      }
      case 'earnings': {
        if (!symbol) return res.status(400).json({ error: 'symbol required' });
        const params = new URLSearchParams({ symbol, token: apiKey });
        url = `https://finnhub.io/api/v1/stock/earnings?${params}`;
        cacheSeconds = 3600;
        break;
      }
      case 'quote': {
        if (!symbol) return res.status(400).json({ error: 'symbol required' });
        const params = new URLSearchParams({ symbol, token: apiKey });
        url = `https://finnhub.io/api/v1/quote?${params}`;
        cacheSeconds = 300; // 5 min — price data changes frequently
        break;
      }
      case 'candle': {
        if (!symbol || !from || !to) return res.status(400).json({ error: 'symbol, from, to required' });
        const params = new URLSearchParams({
          symbol,
          resolution: resolution || 'D',
          from,
          to,
          token: apiKey,
        });
        url = `https://finnhub.io/api/v1/stock/candle?${params}`;
        cacheSeconds = 3600;
        break;
      }
      default:
        return res.status(400).json({ error: `Unknown type: ${type}` });
    }

    res.setHeader('Cache-Control', `public, s-maxage=${cacheSeconds}, stale-while-revalidate=${cacheSeconds * 2}`);

    const r = await fetch(url);
    if (!r.ok) throw new Error(`Finnhub returned ${r.status}`);
    const data = await r.json();
    return res.status(200).json(data);
  } catch (e) {
    return res.status(502).json({ error: e.message });
  }
}
