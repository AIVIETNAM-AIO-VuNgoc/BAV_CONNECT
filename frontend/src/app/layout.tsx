import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { DemoApp } from '@/components/layout/demo-app';
import { LiveLayout } from '@/components/layout/live-layout';
import { isDemoMode } from '@/lib/app-mode';
import './globals.css';
import './futuristic.css';

export const metadata: Metadata = {
  title: 'BAV Connect — Chợ sinh viên',
  description:
    'Kết nối nhu cầu, trao đổi vật phẩm và lan tỏa giá trị trong cộng đồng sinh viên BAV.',
  icons: {
    icon: [
      { url: '/favicon.ico?v=1', sizes: 'any' },
      { url: '/favicon.ico?v=1', type: 'image/x-icon' },
    ],
    shortcut: '/favicon.ico?v=1',
  },
  ...(isDemoMode ? { robots: { index: false, follow: false } } : {}),
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" data-theme="dark" suppressHydrationWarning>
      <body>{isDemoMode ? <DemoApp /> : <LiveLayout>{children}</LiveLayout>}</body>
    </html>
  );
}