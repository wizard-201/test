import { SentimentResult } from '@/lib/types';

interface SentimentBadgeProps {
  sentiment: SentimentResult | null | undefined;
  isLoading?: boolean;
}

export default function SentimentBadge({ sentiment, isLoading }: SentimentBadgeProps) {
  if (isLoading) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs bg-gray-700/50 text-gray-400 animate-pulse">
        分析中...
      </span>
    );
  }

  if (!sentiment) {
    return null; // Graceful degradation: don't show anything if no sentiment
  }

  const config = {
    positive: {
      label: '看涨',
      className: 'bg-green-500/15 text-green-400 border-green-500/30',
    },
    negative: {
      label: '看跌',
      className: 'bg-red-500/15 text-red-400 border-red-500/30',
    },
    neutral: {
      label: '中性',
      className: 'bg-gray-500/15 text-gray-400 border-gray-500/30',
    },
  };

  const { label, className } = config[sentiment.label];

  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs border ${className}`}>
      <span>{label}</span>
      {sentiment.confidence >= 0.7 && (
        <span className="opacity-60">{Math.round(sentiment.confidence * 100)}%</span>
      )}
    </span>
  );
}
