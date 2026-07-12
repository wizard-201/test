import { NextRequest, NextResponse } from 'next/server';
import { batchAnalyzeSentiment } from '@/lib/sentiment';
import { cache } from '@/lib/cache';
import { CACHE_TTL } from '@/lib/constants';
import { SentimentResult, ApiResponse } from '@/lib/types';

// Simple hash function for cache keys
function hashText(text: string): string {
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0; // Convert to 32bit integer
  }
  return `sentiment:${hash}`;
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { headlines } = body as { headlines: string[] };

    if (!headlines || !Array.isArray(headlines) || headlines.length === 0) {
      return NextResponse.json<ApiResponse<null>>({
        success: false,
        error: 'headlines array is required',
        timestamp: Date.now(),
      }, { status: 400 });
    }

    // Limit to 10 headlines per request
    const limitedHeadlines = headlines.slice(0, 10);
    
    const sentiments: Record<string, SentimentResult | null> = {};
    const uncachedHeadlines: string[] = [];

    // Check cache for each headline
    for (const headline of limitedHeadlines) {
      const cacheKey = hashText(headline);
      const cached = cache.get<SentimentResult>(cacheKey);
      if (cached) {
        sentiments[headline] = cached;
      } else {
        uncachedHeadlines.push(headline);
      }
    }

    // Analyze uncached headlines
    if (uncachedHeadlines.length > 0) {
      const results = await batchAnalyzeSentiment(uncachedHeadlines);
      
      for (const headline of uncachedHeadlines) {
        const result = results.get(headline) || null;
        sentiments[headline] = result;
        
        // Cache successful results for 24 hours
        if (result) {
          const cacheKey = hashText(headline);
          cache.set(cacheKey, result, CACHE_TTL.SENTIMENT);
        }
      }
    }

    return NextResponse.json<ApiResponse<Record<string, SentimentResult | null>>>({
      success: true,
      data: sentiments,
      timestamp: Date.now(),
    });
  } catch (error) {
    return NextResponse.json<ApiResponse<null>>({
      success: false,
      error: 'Sentiment analysis failed',
      timestamp: Date.now(),
    }, { status: 500 });
  }
}
