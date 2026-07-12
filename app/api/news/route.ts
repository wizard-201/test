import { NextRequest, NextResponse } from 'next/server';
import { getMarketNews, getCompanyNews } from '@/lib/finnhub';
import { cache } from '@/lib/cache';
import { CACHE_TTL, MARKETS } from '@/lib/constants';
import { NewsArticle, ApiResponse } from '@/lib/types';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const market = searchParams.get('market') || 'general';
  const limit = parseInt(searchParams.get('limit') || '20');

  const cacheKey = `news:${market}:${limit}`;

  // Check cache first
  const cached = cache.get<NewsArticle[]>(cacheKey);
  if (cached) {
    return NextResponse.json<ApiResponse<NewsArticle[]>>({
      success: true,
      data: cached,
      timestamp: Date.now(),
    });
  }

  try {
    let articles: NewsArticle[];

    if (market === 'general' || market === 'all') {
      // Fetch general market news
      articles = await getMarketNews('general');
    } else {
      // Fetch news for specific market's symbols
      const marketConfig = MARKETS[market];
      if (!marketConfig) {
        return NextResponse.json<ApiResponse<null>>({
          success: false,
          error: `Invalid market: ${market}`,
          timestamp: Date.now(),
        }, { status: 400 });
      }

      // Get news for first 2 symbols of the market (to stay within rate limits)
      const today = new Date();
      const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      const from = weekAgo.toISOString().split('T')[0];
      const to = today.toISOString().split('T')[0];

      const newsPromises = marketConfig.symbols.slice(0, 2).map(symbol =>
        getCompanyNews(symbol, from, to).catch(() => [])
      );
      const results = await Promise.all(newsPromises);
      articles = results.flat();

      // Deduplicate by headline hash
      const seen = new Set<string>();
      articles = articles.filter(article => {
        const key = article.headline.toLowerCase().trim();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });

      // Sort by date (newest first)
      articles.sort((a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
    }

    // Limit results
    articles = articles.slice(0, limit);

    // Cache results
    cache.set(cacheKey, articles, CACHE_TTL.NEWS);

    return NextResponse.json<ApiResponse<NewsArticle[]>>({
      success: true,
      data: articles,
      timestamp: Date.now(),
    });
  } catch (error) {
    // Try stale cache
    const stale = cache.get<NewsArticle[]>(cacheKey);
    if (stale) {
      return NextResponse.json<ApiResponse<NewsArticle[]>>({
        success: true,
        data: stale,
        timestamp: Date.now(),
        isDelayed: true,
      });
    }

    return NextResponse.json<ApiResponse<null>>({
      success: false,
      error: 'Failed to fetch news',
      timestamp: Date.now(),
    }, { status: 500 });
  }
}
