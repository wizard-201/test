'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, Activity } from 'lucide-react';

export default function Header() {
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="border-b border-gray-800 bg-gray-900/95 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-[1920px] mx-auto px-3 md:px-4 h-12 md:h-14 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 md:h-6 md:w-6 text-blue-500" />
          <h1 className="text-base md:text-lg font-bold text-white">全球金融看板</h1>
        </div>
        <div className="flex items-center gap-3 md:gap-4">
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-gray-400">
            <Activity className="h-3 w-3 text-green-500" />
            <span>实时</span>
          </div>
          {currentTime && (
            <span className="text-xs font-mono text-gray-400">
              {currentTime}
            </span>
          )}
          <span className="hidden md:inline text-xs text-gray-500">
            数据来源: Finnhub
          </span>
        </div>
      </div>
    </header>
  );
}
