import { NewsArticle, SentimentResult } from '@/lib/types';
import { formatRelativeTime } from '@/lib/utils';
import { ExternalLink } from 'lucide-react';
import SentimentBadge from './SentimentBadge';

interface NewsCardProps {
  article: NewsArticle;
  sentiment?: SentimentResult | null;
  sentimentLoading?: boolean;
}

export default function NewsCard({ article, sentiment, sentimentLoading }: NewsCardProps) {
  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block bg-gray-800/50 rounded-lg p-4 hover:bg-gray-800 transition-colors border border-gray-700/50 group"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-medium text-white group-hover:text-blue-400 transition-colors line-clamp-2">
            {article.headline}
          </h3>
          <p className="mt-1 text-xs text-gray-400 line-clamp-2">
            {article.summary}
          </p>
          <div className="mt-2 flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <span>{article.source}</span>
              <span>·</span>
              <span>{formatRelativeTime(article.publishedAt)}</span>
              {article.relatedSymbols.length > 0 && (
                <>
                  <span>·</span>
                  <span className="text-blue-400">
                    {article.relatedSymbols.slice(0, 3).join(', ')}
                  </span>
                </>
              )}
            </div>
            <SentimentBadge sentiment={sentiment} isLoading={sentimentLoading} />
          </div>
        </div>
        <ExternalLink className="h-4 w-4 text-gray-600 group-hover:text-gray-400 flex-shrink-0 mt-1" />
      </div>
    </a>
  );
}
