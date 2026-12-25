'use client';
import type { DemoAppState } from '@/hooks/use-demo-app';
import { Bell, Check } from 'lucide-react';
import { PageHeading } from '@/components/ui/demo-ui';

export function NotificationsScreen({ state }: { state: DemoAppState }) {
  const { route, notices, read, setRead, notify } = state;
  return (
    <>
      {route === 'notifications' && (
        <>
          <PageHeading title="Thông báo" sub="Theo dõi cập nhật về bài đăng, đề nghị và giao dịch.">
            <button
              className="secondary"
              onClick={() => {
                setRead(true);
                notify('Đã đánh dấu tất cả là đã đọc.');
              }}
            >
              <Check size={18} /> Đánh dấu đã đọc
            </button>
          </PageHeading>
          <div className="table-card">
            {notices.map((n, i) => (
              <div className="list-row" key={i}>
                <span className="stat-icon">
                  <Bell size={20} />
                </span>
                <div className="grow">
                  <b>{n}</b>
                  <small>Thông báo demo</small>
                </div>
                {!read && <span className="demo-dot" />}
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
