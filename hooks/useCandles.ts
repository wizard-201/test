'use client';

import useSWR from 'swr';
import { CandleData, ApiResponse } from '@/lib/types';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export function useCandles(symbol: string | null, resolution: string = 'D') {
  const { data, error, isLoading } = useSWR<ApiResponse<CandleData[]>>(
    symbol ? `/api/quotes/candles?symbol=${symbol}&resolution=${resolution}` : null,
    fetcher,
    {
      refreshInterval: 300000, // 5 minutes
      revalidateOnFocus: false,
      dedupingInterval: 60000,
    }
  );

  return {
    candles: data?.data || [],
    isLoading,
    isError: !!error || data?.success === false,
  };
}
