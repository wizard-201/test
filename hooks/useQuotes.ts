'use client';

import useSWR from 'swr';
import { Quote, ApiResponse } from '@/lib/types';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useQuotes(market: string) {
  const { data, error, isLoading, mutate } = useSWR<ApiResponse<Quote[]>>(
    `/api/quotes?market=${market}`,
    fetcher,
    {
      refreshInterval: 30000, // 30 seconds
      revalidateOnFocus: false,
      dedupingInterval: 10000,
      errorRetryCount: 3,
    }
  );

  return {
    quotes: data?.data || [],
    isLoading,
    isError: !!error || data?.success === false,
    isDelayed: data?.isDelayed || false,
    refresh: mutate,
  };
}
