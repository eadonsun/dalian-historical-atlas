import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '大连历史地图集 | Dalian Historical Atlas',
  description: '交互式大连历史地图浏览平台',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}
