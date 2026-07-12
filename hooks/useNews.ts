'use client';

import useSWR from 'swr';
import { NewsArticle, ApiResponse } from '@/lib/types';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useNews(market: string = 'general', limit: number = 20) {
  const { data, error, isLoading, mutate } = useSWR<ApiResponse<NewsArticle[]>>(
    `/api/news?market=${market}&limit=${limit}`,
    fetcher,
    {
      refreshInterval: 900000, // 15 minutes
      revalidateOnFocus: false,
      dedupingInterval: 60000, // 1 min dedup
      errorRetryCount: 2,
    }
  );

  return {
    articles: data?.data || [],
    isLoading,
    isError: !!error || data?.success === false,
    isDelayed: data?.isDelayed || false,
    refresh: mutate,
  };
}
