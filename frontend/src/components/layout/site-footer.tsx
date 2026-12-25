'use client';
import type { DemoAppState } from '@/hooks/use-demo-app';
import { MessageCircle, ShoppingBag, House, Users, UserRound } from 'lucide-react';

export function SiteFooter({ state }: { state: DemoAppState }) {
  const { route, user, go } = state;
  return (
    <>
      <footer>
        <div className="footer-inner">
          <div className="footer-brand">
            <div className="brand-mark">
              <span />
              <span />
              <span />
            </div>
            <div>
              <b>BAV Connect</b>
              <small>Connect more, waste less.</small>
            </div>
          </div>
          <span>Prototype cuộc thi Dev Champion · Dữ liệu minh họa</span>
          <button onClick={() => go('admin')}>Quản trị demo</button>
        </div>
      </footer>
      <div className="mobile-bottom">
        {[
          { id: 'home', icon: House, label: 'Trang chủ' },
          { id: 'marketplace', icon: ShoppingBag, label: 'Chợ' },
          { id: 'community', icon: Users, label: 'Cộng đồng' },
          { id: 'messages', icon: MessageCircle, label: 'Tin nhắn' },
          { id: user ? 'dashboard' : 'login', icon: UserRound, label: 'Tôi' },
        ].map((n) => (
          <button key={n.id} className={route === n.id ? 'active' : ''} onClick={() => go(n.id)}>
            <n.icon size={21} />
            <span>{n.label}</span>
          </button>
        ))}
      </div>
    </>
  );
}
