'use client';

import { useState } from 'react';
import QuotePanel from '@/components/QuotePanel';
import NewsPanel from '@/components/NewsPanel';
import TradingChart from '@/components/TradingChart';

export default function DashboardPage() {
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>('AAPL');

  return (
    <div className="p-3 md:p-4 min-h-[calc(100vh-7rem)]">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3 md:gap-4 h-full min-h-[calc(100vh-8rem)]">
        {/* Left: Quote Panel */}
        <div className="md:col-span-1 lg:col-span-3 h-[400px] md:h-auto overflow-hidden">
          <QuotePanel
            onSelectSymbol={setSelectedSymbol}
            selectedSymbol={selectedSymbol}
          />
        </div>

        {/* Center: Chart */}
        <div className="md:col-span-1 lg:col-span-5 h-[350px] md:h-auto bg-gray-800/30 rounded-lg border border-gray-700/50 overflow-hidden">
          <TradingChart symbol={selectedSymbol} />
        </div>

        {/* Right: News Panel */}
        <div className="md:col-span-2 lg:col-span-4 h-[500px] md:h-auto overflow-hidden">
          <NewsPanel />
        </div>
      </div>
    </div>
  );
}
