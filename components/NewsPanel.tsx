'use client';

import { useState } from 'react';
import { useNews } from '@/hooks/useNews';
import { useSentiment } from '@/hooks/useSentiment';
import NewsCard from './NewsCard';
import { RefreshCw } from 'lucide-react';

const NEWS_FILTERS = [
  { key: 'general', label: '全球' },
  { key: 'US', label: '美股' },
  { key: 'CN', label: 'A股' },
  { key: 'HK', label: '港股' },
  { key: 'EU', label: '欧股' },
];

export default function NewsPanel() {
  const [selectedFilter, setSelectedFilter] = useState('general');
  const { articles, isLoading, isError, isDelayed, refresh } = useNews(selectedFilter, 20);
  
  // Extract headlines for sentiment analysis (only when articles are loaded)
  const headlines = articles.map(a => a.headline);
  const { sentiments, isLoading: sentimentLoading } = useSentiment(headlines);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-white">全球财经新闻</h2>
        <button
          onClick={() => refresh()}
          className="text-gray-400 hover:text-white transition-colors p-1"
          title="刷新"
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1 p-1.5 bg-gray-900/50 rounded-lg mb-3">
        {NEWS_FILTERS.map((filter) => (
          <button
            key={filter.key}
            onClick={() => setSelectedFilter(filter.key)}
            className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
              selectedFilter === filter.key
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Status indicator */}
      {isDelayed && (
        <div className="text-xs text-yellow-500 mb-2 px-1">⚠️ 显示缓存数据</div>
      )}

      {/* News List */}
      <div className="flex-1 space-y-2 overflow-y-auto">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-gray-800/50 rounded-lg p-4 animate-pulse">
              <div className="space-y-2">
                <div className="h-4 w-full bg-gray-700 rounded" />
                <div className="h-4 w-3/4 bg-gray-700 rounded" />
                <div className="h-3 w-full bg-gray-700/50 rounded mt-2" />
                <div className="flex gap-3 mt-3">
                  <div className="h-3 w-16 bg-gray-700/50 rounded" />
                  <div className="h-3 w-20 bg-gray-700/50 rounded" />
                </div>
              </div>
            </div>
          ))
        ) : isError ? (
          <div className="text-center text-gray-500 py-8">
            <p className="text-sm">新闻加载失败</p>
            <p className="text-xs mt-1">请稍后重试</p>
            <button
              onClick={() => refresh()}
              className="mt-3 text-xs text-blue-400 hover:text-blue-300"
            >
              点击重试
            </button>
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <p className="text-sm">暂无新闻</p>
          </div>
        ) : (
          articles.map((article) => (
            <NewsCard
              key={article.id}
              article={article}
              sentiment={sentiments[article.headline] || undefined}
              sentimentLoading={sentimentLoading && !sentiments[article.headline]}
            />
          ))
        )}
      </div>
    </div>
  );
}
