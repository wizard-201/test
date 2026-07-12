import { Quote } from '@/lib/types';
import { formatPrice, formatPercent, formatVolume, getChangeColor } from '@/lib/utils';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface QuoteCardProps {
  quote: Quote;
}

export default function QuoteCard({ quote }: QuoteCardProps) {
  const colorClass = getChangeColor(quote.change);
  const Icon = quote.change > 0 ? TrendingUp : quote.change < 0 ? TrendingDown : Minus;

  return (
    <div className="bg-gray-800/50 rounded-lg p-3 hover:bg-gray-800 transition-colors border border-gray-700/50">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold text-white text-sm">{quote.symbol}</div>
          <div className="text-xs text-gray-400 truncate max-w-[100px]">{quote.name}</div>
        </div>
        <div className="text-right">
          <div className="font-mono font-semibold text-white text-sm">
            {formatPrice(quote.price)}
          </div>
          <div className={`flex items-center justify-end gap-1 text-xs ${colorClass}`}>
            <Icon className="h-3 w-3" />
            <span>{formatPercent(quote.changePercent)}</span>
          </div>
        </div>
      </div>
      <div className="mt-2 flex justify-between text-xs text-gray-500">
        <span>成交量: {formatVolume(quote.volume)}</span>
      </div>
    </div>
  );
}
