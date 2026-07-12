'use client';

import useSWR from 'swr';
import { SentimentResult, ApiResponse } from '@/lib/types';

const sentimentFetcher = async (url: string, headlines: string[]): Promise<ApiResponse<Record<string, SentimentResult | null>>> => {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ headlines }),
  });
  return response.json();
};

/**
 * Hook to fetch sentiment analysis for a list of headlines.
 * Only fetches when headlines are provided (non-empty array).
 * Results are keyed by headline text.
 */
export function useSentiment(headlines: string[]) {
  // Create a stable key based on headlines
  const key = headlines.length > 0 ? `/api/sentiment:${headlines.slice(0, 10).join('|').substring(0, 200)}` : null;

  const { data, error, isLoading } = useSWR(
    key,
    () => sentimentFetcher('/api/sentiment', headlines.slice(0, 10)),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      dedupingInterval: 300000, // 5 min dedup
      errorRetryCount: 1,
    }
  );

  return {
    sentiments: data?.data || {},
    isLoading,
    isError: !!error || data?.success === false,
  };
}
