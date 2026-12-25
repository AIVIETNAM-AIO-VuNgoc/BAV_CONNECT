'use client';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Moon, Sun } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useState, type ReactNode } from 'react';
import { useLiveUi } from '@/stores/live-ui';

export function LiveLayout({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { retry: false, staleTime: 30_000 },
        },
      }),
  );
  const { theme, toggleTheme } = useLiveUi();
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <QueryClientProvider client={queryClient}>
      <div className="app">
        <header className="topbar">
          <div className="header-inner">
            <Link className="brand" href="/" aria-label="BAV Connect trang chủ">
              <div className="brand-mark">
                <span />
                <span />
                <span />
              </div>
              <div>
                BAV<span>Connect</span>
                <small>Campus marketplace</small>
              </div>
            </Link>
            <div className="header-actions ml-auto">
              <Link href="/marketplace" className="text-link">
                Marketplace
              </Link>
              <button
                className="icon-button theme-control"
                onClick={toggleTheme}
                aria-label="Đổi giao diện sáng tối"
              >
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
              </button>
            </div>
          </div>
        </header>
        <main className="main">{children}</main>
        <footer>
          <div className="footer-inner">
            <div className="footer-brand">
              <span className="brand-mark">
                <span />
                <span />
                <span />
              </span>
              <div>
                <b>BAV Connect</b>
                <small>Connect more, waste less.</small>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </QueryClientProvider>
  );
}
