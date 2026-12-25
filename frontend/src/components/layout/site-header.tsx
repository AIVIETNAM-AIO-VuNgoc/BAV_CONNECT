'use client';
import type { DemoAppState } from '@/hooks/use-demo-app';
import {
  Heart,
  Bell,
  MessageCircle,
  Plus,
  Menu,
  X,
  Sun,
  Moon,
  ChevronRight,
  ChevronDown,
  UserRound,
} from 'lucide-react';
import { nav } from '@/lib/demo-constants';
import { Avatar } from '@/components/ui/demo-ui';

export function SiteHeader({ state }: { state: DemoAppState }) {
  const { route, theme, setTheme, user, notices, read, mobile, setMobile, go, openNew } = state;
  return (
    <>
      <header className="topbar">
        <div className="header-inner">
          <button className="brand" onClick={() => go('home')} aria-label="BAV Connect trang chủ">
            <div className="brand-mark">
              <span />
              <span />
              <span />
            </div>
            <div>
              BAV<span>Connect</span>
              <small>Campus marketplace</small>
            </div>
          </button>
          <nav className={mobile ? 'nav open' : 'nav'} aria-label="Điều hướng chính">
            {nav.map((n) => (
              <button
                key={n.id}
                className={route === n.id ? 'nav-active' : ''}
                onClick={() => go(n.id)}
              >
                {n.label}
              </button>
            ))}
          </nav>
          <div className="header-actions">
            <button
              className="icon-button theme-control"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              aria-label="Đổi giao diện sáng tối"
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>
            <button
              className="icon-button desktop-icon"
              onClick={() => go('messages')}
              aria-label="Tin nhắn"
            >
              <MessageCircle size={21} />
            </button>
            <button
              className="icon-button notification-button"
              onClick={() => go('notifications')}
              aria-label="Thông báo"
            >
              <Bell size={21} />
              {!read && notices.length > 0 && <i />}
            </button>
            <button
              className="icon-button desktop-icon"
              onClick={() => go('favorites')}
              aria-label="Đã lưu"
            >
              <Heart size={21} />
            </button>
            <button className="primary small" onClick={openNew}>
              <Plus size={19} /> <span>Đăng bài</span>
            </button>
            <button
              className="profile-button"
              onClick={() => go(user ? 'dashboard' : 'login')}
              aria-label={user ? 'Tài khoản' : 'Đăng nhập'}
            >
              {user ? (
                <Avatar
                  initials={user === 'Sinh viên demo' ? 'SV' : user.slice(0, 2).toUpperCase()}
                />
              ) : (
                <UserRound size={20} />
              )}
              <ChevronDown size={14} />
            </button>
            <button
              className="icon-button mobile-menu"
              onClick={() => setMobile((x) => !x)}
              aria-label="Menu"
            >
              {mobile ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
      <div className="demo-line">
        <div>
          <span className="demo-dot" /> Bản trải nghiệm · Dữ liệu mô phỏng
        </div>
        <button onClick={() => go('admin')}>
          Chế độ quản trị <ChevronRight size={14} />
        </button>
      </div>
    </>
  );
}
