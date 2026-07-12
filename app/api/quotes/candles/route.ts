import { NextRequest, NextResponse } from 'next/server';
import { getCandles } from '@/lib/finnhub';
import { cache } from '@/lib/cache';
import { CACHE_TTL } from '@/lib/constants';
import { CandleData, ApiResponse } from '@/lib/types';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get('symbol');
  const resolution = searchParams.get('resolution') || 'D';

  if (!symbol) {
    return NextResponse.json<ApiResponse<null>>({
      success: false,
      error: 'Symbol is required',
      timestamp: Date.now(),
    }, { status: 400 });
  }

  const cacheKey = `candles:${symbol}:${resolution}`;

  const cached = cache.get<CandleData[]>(cacheKey);
  if (cached) {
    return NextResponse.json<ApiResponse<CandleData[]>>({
      success: true,
      data: cached,
      timestamp: Date.now(),
    });
  }

  try {
    const candles = await getCandles(symbol, resolution);
    cache.set(cacheKey, candles, CACHE_TTL.CANDLES);

    return NextResponse.json<ApiResponse<CandleData[]>>({
      success: true,
      data: candles,
      timestamp: Date.now(),
    });
  } catch (error) {
    return NextResponse.json<ApiResponse<null>>({
      success: false,
      error: 'Failed to fetch candle data',
      timestamp: Date.now(),
    }, { status: 500 });
  }
}
