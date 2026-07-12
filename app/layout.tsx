import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '全球金融看板 - 实时行情与智能新闻',
  description: '覆盖美股、A股、港股、欧股的全球金融信息看板，集成AI情感分析',
  keywords: ['股票', '行情', '新闻', '金融', 'AI', '情感分析'],
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#030712',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className="dark">
      <body className={`${inter.className} bg-gray-950 text-gray-100 min-h-screen flex flex-col`}>
        <Header />
        <main className="max-w-[1920px] mx-auto w-full flex-1">
          {children}
        </main>
        <footer className="border-t border-gray-800 py-3 px-4 text-center">
          <p className="text-xs text-gray-500">
            免责声明：本看板数据仅供参考，不构成任何投资建议。投资有风险，入市需谨慎。
          </p>
          <p className="text-xs text-gray-600 mt-1">
            数据来源: Finnhub · 情感分析: FinBERT
          </p>
        </footer>
      </body>
    </html>
  );
}
