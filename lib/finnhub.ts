import { Quote, CandleData, NewsArticle } from './types';

const FINNHUB_BASE = 'https://finnhub.io/api/v1';
const API_KEY = process.env.FINNHUB_API_KEY || '';

// Rate limiting: track calls
let callCount = 0;
let callResetTime = Date.now() + 60000;

async function finnhubFetch<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  // Rate limit check
  if (Date.now() > callResetTime) {
    callCount = 0;
    callResetTime = Date.now() + 60000;
  }
  if (callCount >= 55) { // Leave buffer from 60/min limit
    throw new Error('Rate limit approaching');
  }
  callCount++;

  const url = new URL(`${FINNHUB_BASE}${endpoint}`);
  url.searchParams.set('token', API_KEY);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const response = await fetch(url.toString());

  if (!response.ok) {
    throw new Error(`Finnhub API error: ${response.status} ${response.statusText}`);
  }

  return response.json();
}

// Symbol name mapping for display
const SYMBOL_NAMES: Record<string, string> = {
  'AAPL': 'Apple Inc.',
  'MSFT': 'Microsoft',
  'GOOGL': 'Alphabet',
  'NVDA': 'NVIDIA',
  'TSLA': 'Tesla',
  '600519.SS': '贵州茅台',
  '000858.SZ': '五粮液',
  '601318.SS': '中国平安',
  '0700.HK': '腾讯控股',
  '9988.HK': '阿里巴巴',
  '3690.HK': '美团',
  'SAP.DE': 'SAP',
  'ASML.AS': 'ASML',
  'MC.PA': 'LVMH',
};

export async function getQuote(symbol: string): Promise<Quote> {
  const data = await finnhubFetch<{
    c: number; // current price
    d: number; // change
    dp: number; // percent change
    h: number; // high
    l: number; // low
    o: number; // open
    pc: number; // previous close
    t: number; // timestamp
  }>('/quote', { symbol });

  return {
    symbol,
    name: SYMBOL_NAMES[symbol] || symbol,
    price: data.c,
    change: data.d,
    changePercent: data.dp,
    high: data.h,
    low: data.l,
    volume: 0, // Quote endpoint doesn't include volume
    lastUpdated: new Date(data.t * 1000).toISOString(),
  };
}

export async function getBatchQuotes(symbols: string[]): Promise<Quote[]> {
  const quotes: Quote[] = [];
  for (const symbol of symbols) {
    try {
      // Add 50ms delay between calls to avoid rate limiting
      if (quotes.length > 0) {
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      const quote = await getQuote(symbol);
      quotes.push(quote);
    } catch (error) {
      console.error(`Failed to fetch quote for ${symbol}:`, error);
      // Return a placeholder for failed quotes
      quotes.push({
        symbol,
        name: SYMBOL_NAMES[symbol] || symbol,
        price: 0,
        change: 0,
        changePercent: 0,
        high: 0,
        low: 0,
        volume: 0,
        lastUpdated: new Date().toISOString(),
        isDelayed: true,
      });
    }
  }
  return quotes;
}

export async function getCandles(
  symbol: string,
  resolution: string = 'D',
  from?: number,
  to?: number
): Promise<CandleData[]> {
  const now = Math.floor(Date.now() / 1000);
  const defaultFrom = now - 90 * 24 * 60 * 60; // 90 days ago

  const data = await finnhubFetch<{
    c: number[]; // close
    h: number[]; // high
    l: number[]; // low
    o: number[]; // open
    t: number[]; // timestamp
    v: number[]; // volume
    s: string;   // status
  }>('/stock/candle', {
    symbol,
    resolution,
    from: String(from || defaultFrom),
    to: String(to || now),
  });

  if (data.s !== 'ok' || !data.t) {
    return [];
  }

  return data.t.map((timestamp, i) => ({
    time: timestamp,
    open: data.o[i],
    high: data.h[i],
    low: data.l[i],
    close: data.c[i],
    volume: data.v[i],
  }));
}

export async function getMarketNews(category: string = 'general'): Promise<NewsArticle[]> {
  const data = await finnhubFetch<Array<{
    id: number;
    headline: string;
    summary: string;
    source: string;
    url: string;
    datetime: number;
    related: string;
    image: string;
    category: string;
  }>>('/news', { category });

  return data.slice(0, 30).map(item => ({
    id: String(item.id),
    headline: item.headline,
    summary: item.summary,
    source: item.source,
    url: item.url,
    publishedAt: new Date(item.datetime * 1000).toISOString(),
    relatedSymbols: item.related ? item.related.split(',').filter(Boolean) : [],
    image: item.image || undefined,
  }));
}

export async function getCompanyNews(
  symbol: string,
  from: string,
  to: string
): Promise<NewsArticle[]> {
  const data = await finnhubFetch<Array<{
    id: number;
    headline: string;
    summary: string;
    source: string;
    url: string;
    datetime: number;
    related: string;
    image: string;
  }>>('/company-news', { symbol, from, to });

  return data.slice(0, 20).map(item => ({
    id: String(item.id),
    headline: item.headline,
    summary: item.summary,
    source: item.source,
    url: item.url,
    publishedAt: new Date(item.datetime * 1000).toISOString(),
    relatedSymbols: [symbol],
    image: item.image || undefined,
  }));
}
