import { MarketConfig } from './types';

export const MARKETS: Record<string, MarketConfig> = {
  US: {
    id: 'US',
    name: '美股',
    symbols: ['AAPL', 'MSFT', 'GOOGL', 'NVDA', 'TSLA'],
    timezone: 'America/New_York',
    tradingHours: { open: '09:30', close: '16:00' },
  },
  CN: {
    id: 'CN',
    name: 'A股',
    symbols: ['600519.SS', '000858.SZ', '601318.SS'],
    timezone: 'Asia/Shanghai',
    tradingHours: { open: '09:30', close: '15:00' },
  },
  HK: {
    id: 'HK',
    name: '港股',
    symbols: ['0700.HK', '9988.HK', '3690.HK'],
    timezone: 'Asia/Hong_Kong',
    tradingHours: { open: '09:30', close: '16:00' },
  },
  EU: {
    id: 'EU',
    name: '欧股',
    symbols: ['SAP.DE', 'ASML.AS', 'MC.PA'],
    timezone: 'Europe/Berlin',
    tradingHours: { open: '09:00', close: '17:30' },
  },
};

export const DEFAULT_MARKET = 'US';

export const CACHE_TTL = {
  QUOTES: 30, // seconds during trading hours
  QUOTES_OFF_HOURS: 300, // 5 min during off hours
  NEWS: 900, // 15 min
  SENTIMENT: 86400, // 24 hours
  CANDLES: 300, // 5 min
};

export const API_CONFIG = {
  FINNHUB_BASE_URL: 'https://finnhub.io/api/v1',
  HUGGINGFACE_API_URL: 'https://api-inference.huggingface.co/models/ProsusAI/finbert',
};
