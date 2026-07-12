// Market quote data
export interface Quote {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  volume: number;
  lastUpdated: string;
  isDelayed?: boolean;
}

// News article
export interface NewsArticle {
  id: string;
  headline: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
  relatedSymbols: string[];
  sentiment?: SentimentResult;
  image?: string;
}

// Sentiment analysis result
export interface SentimentResult {
  label: 'positive' | 'negative' | 'neutral';
  score: number;
  confidence: number;
}

// Market configuration
export interface MarketConfig {
  id: string;
  name: string;
  symbols: string[];
  timezone: string;
  tradingHours: { open: string; close: string };
}

// API response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: number;
  isDelayed?: boolean;
}

// Candle data for charts
export interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}
