'use client';

import { useState } from 'react';
import { MARKETS } from '@/lib/constants';
import { useQuotes } from '@/hooks/useQuotes';
import QuoteCard from './QuoteCard';

interface QuotePanelProps {
  onSelectSymbol?: (symbol: string) => void;
  selectedSymbol?: string | null;
}

export default function QuotePanel({ onSelectSymbol, selectedSymbol }: QuotePanelProps) {
  const [selectedMarket, setSelectedMarket] = useState('US');
  const { quotes, isLoading, isError, isDelayed } = useQuotes(selectedMarket);

  return (
    <div className="h-full flex flex-col">
      {/* Market Tabs */}
      <div className="flex gap-1 p-2 bg-gray-900/50 rounded-lg mb-3">
        {Object.entries(MARKETS).map(([key, market]) => (
          <button
            key={key}
            onClick={() => setSelectedMarket(key)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              selectedMarket === key
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            {market.name}
          </button>
        ))}
      </div>

      {/* Status indicator */}
      {isDelayed && (
        <div className="text-xs text-yellow-500 mb-2 px-1">⚠️ 数据延迟</div>
      )}

      {/* Quote List */}
      <div className="flex-1 space-y-2 overflow-y-auto">
        {isLoading ? (
          // Loading skeleton
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-gray-800/50 rounded-lg p-3 animate-pulse">
              <div className="flex justify-between">
                <div className="space-y-2">
                  <div className="h-4 w-16 bg-gray-700 rounded" />
                  <div className="h-3 w-24 bg-gray-700 rounded" />
                </div>
                <div className="space-y-2 text-right">
                  <div className="h-4 w-20 bg-gray-700 rounded" />
                  <div className="h-3 w-14 bg-gray-700 rounded" />
                </div>
              </div>
            </div>
          ))
        ) : isError ? (
          <div className="text-center text-gray-500 py-8">
            <p className="text-sm">数据加载失败</p>
            <p className="text-xs mt-1">请检查网络连接</p>
          </div>
        ) : (
          quotes.map((quote) => (
            <div
              key={quote.symbol}
              onClick={() => onSelectSymbol?.(quote.symbol)}
              className={`cursor-pointer rounded-lg transition-all ${
                selectedSymbol === quote.symbol ? 'ring-1 ring-blue-500' : ''
              }`}
            >
              <QuoteCard quote={quote} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
