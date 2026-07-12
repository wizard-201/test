import { NextRequest, NextResponse } from 'next/server';
import { getBatchQuotes } from '@/lib/finnhub';
import { cache } from '@/lib/cache';
import { MARKETS, CACHE_TTL } from '@/lib/constants';
import { Quote, ApiResponse } from '@/lib/types';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const market = searchParams.get('market') || 'US';

  const marketConfig = MARKETS[market];
  if (!marketConfig) {
    return NextResponse.json<ApiResponse<null>>({
      success: false,
      error: `Invalid market: ${market}`,
      timestamp: Date.now(),
    }, { status: 400 });
  }

  const cacheKey = `quotes:${market}`;

  // Check cache first
  const cached = cache.get<Quote[]>(cacheKey);
  if (cached) {
    return NextResponse.json<ApiResponse<Quote[]>>({
      success: true,
      data: cached,
      timestamp: Date.now(),
    }, {
      headers: {
        'Cache-Control': 'public, max-age=10, stale-while-revalidate=60',
      },
    });
  }

  try {
    const quotes = await getBatchQuotes(marketConfig.symbols);

    // Cache with appropriate TTL
    cache.set(cacheKey, quotes, CACHE_TTL.QUOTES);

    return NextResponse.json<ApiResponse<Quote[]>>({
      success: true,
      data: quotes,
      timestamp: Date.now(),
    }, {
      headers: {
        'Cache-Control': 'public, max-age=10, stale-while-revalidate=60',
      },
    });
  } catch (error) {
    // Try to return stale cache on error
    const stale = cache.get<Quote[]>(cacheKey);
    if (stale) {
      return NextResponse.json<ApiResponse<Quote[]>>({
        success: true,
        data: stale,
        timestamp: Date.now(),
        isDelayed: true,
      });
    }

    return NextResponse.json<ApiResponse<null>>({
      success: false,
      error: 'Failed to fetch quotes',
      timestamp: Date.now(),
    }, { status: 500 });
  }
}
