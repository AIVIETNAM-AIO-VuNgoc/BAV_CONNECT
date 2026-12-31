"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { RecordBoard } from "@/features/trades/record-board";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { ApiButton, EmptyState, PageHead } from "@/components/ui";
import { ProfilePhone } from "./profile-phone";
import { ThemeSelect } from "@/providers/theme-provider";

export const avatarPresets = [
  "Indigo",
  "Mint",
  "Lavender",
  "Amber",
  "Sky",
  "Rose",
];

function ProfileActions() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const anchor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function dismiss(event: Event) {
      if (
        event.target instanceof Node &&
        !anchor.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus({ preventScroll: true });
    }
    // On touch devices the trigger may blur with a null relatedTarget before link activation.
    document.addEventListener("pointerdown", dismiss, true);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss, true);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);
  return (
    <div className="profile-header-actions">
      <Link className="pixel-btn dashboard-post" href="/marketplace/new">
        + Đăng vật phẩm
      </Link>
      <div className="nav-pop-anchor mobile-overflow-anchor" ref={anchor}>
        <button
          type="button"
          className="iconbtn mobile-more-trigger"
          ref={toggle}
          aria-label="Tác vụ khác"
          aria-expanded={open}
          aria-controls="mobile-more-panel"
          onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true });
            setOpen((value) => !value);
          }}
        >
          <span className="mobile-ellipsis" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </button>
        {open && (
          <div
            id="mobile-more-panel"
            className="nav-pop mobile-more-panel"
            role="group"
            aria-label="Tác vụ khác"
          >
            {[
              ["Ghép nối", "/matching", "star"],
              ["Vật phẩm đã lưu", "/favorites", "heart"],
              ["Giao dịch của tôi", "/trades", "swap"],
              ["Thông báo", "/notifications", "bell"],
              ["Điều khoản", "/terms", "books"],
              ["Giới thiệu BAV Connect", "/about", "logo"],
              ["Đăng nhập / Đăng ký", "/login", "avatar"],
            ].map(([title, href, icon]) => (
              <Fragment key={href}>
                {(href === "/terms" || href === "/login") && (
                  <div className="mobile-more-divider" />
                )}
                <Link
                  className="pop-link mobile-more-row"
                  href={href}
                  onClick={() => setOpen(false)}
                >
                  <img className="icon" src={`/assets/${icon}.png`} alt="" />
                  <span>{title}</span>
                </Link>
              </Fragment>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export function ProfileScreen({
  userId,
  children,
}: {
  userId?: string;
  children?: ReactNode;
}) {
  const pathname = usePathname();
  const tabs = useRef<HTMLElement>(null);
  useEffect(() => {
    const rail = tabs.current;
    const active = rail?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!rail || !active) return;
    const item = active.getBoundingClientRect();
    const bounds = rail.getBoundingClientRect();
    if (item.right > bounds.right) rail.scrollLeft += item.right - bounds.right;
    if (item.left < bounds.left) rail.scrollLeft -= bounds.left - item.left;
  }, [pathname]);
  return (
    <>
      <PageHead
        title={userId ? "Hồ sơ sinh viên" : "Hồ sơ của tôi"}
        subtitle={userId ? undefined : "Không gian sinh viên của bạn."}
      >
        {!userId && <ProfileActions />}
      </PageHead>
      <div
        className={`social-profile ${userId ? "public-profile" : "own-profile"}`}
      >
        <ProfilePhone userId={userId} />
        <section className="social-profile-content">
          {!userId && (
            <div className="stats section">
              {[
                ["bag", "Vật phẩm của tôi"],
                ["swap", "Giao dịch hoàn thành"],
                ["heart", "Đã lưu"],
              ].map(([icon, label]) => (
                <div className="stat" key={label}>
                  <div className="stat-icon">
                    <img src={`/assets/${icon}.png`} alt="" />
                  </div>
                  <div>
                    <b>—</b>
                    <small>{label}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
          {!userId && (
            <nav
              ref={tabs}
              className="dashboard-tabs"
              aria-label="Nội dung hồ sơ"
            >
              {[
                ["/profile/posts", "Bài viết"],
                ["/profile/items", "Vật phẩm của tôi"],
                ["/profile/trades", "Giao dịch"],
                ["/profile/saved", "Đã lưu"],
                ["/profile/badges", "Huy hiệu"],
              ].map(([href, label]) => {
                const active =
                  pathname === href ||
                  (href === "/profile/items" &&
                    [
                      "/profile",
                      "/profile/edit",
                      "/profile/security",
                      "/change-password",
                    ].includes(pathname));
                return (
                  <Link
                    key={href}
                    aria-current={active ? "page" : undefined}
                    className={active ? "active" : ""}
                    href={href}
                    scroll={false}
                  >
                    {label}
                  </Link>
                );
              })}
            </nav>
          )}
          <div className="dashboard-content">
            {children ??
              (userId ? (
                <EmptyState title="Dữ liệu hồ sơ chưa khả dụng" kind="avatar" />
              ) : (
                <RecordBoard mode="own" />
              ))}
          </div>
        </section>
      </div>
    </>
  );
}

export function SecurityScreen() {
  return (
    <>
      <p>Quản lý phương thức đăng nhập Google. API chưa kết nối.</p>
      <div className="auth-provider-card">
        <span className="auth-google-mark">G</span>
        <div>
          <b>Google</b>
          <small>Trạng thái liên kết chưa khả dụng</small>
        </div>
      </div>
      <ApiButton operation="profile.googleLink" className="pixel-btn full">
        Liên kết Google
      </ApiButton>
      <Link className="pixel-btn secondary full" href="/change-password">
        Đổi mật khẩu
      </Link>
      <ThemeSelect />
    </>
  );
}

export function BadgesScreen() {
  return (
    <>
      <div className="achievement-grid">
        {[
          ["✓", "Verified Student", "Xác minh tài khoản"],
          ["♧", "Green Starter", "Hoàn thành giao dịch đầu tiên"],
          ["✦", "Campus Connector", "Tham gia nhóm cộng đồng"],
        ].map(([icon, title, task]) => (
          <article className="achievement locked" key={title}>
            <span className="achievement-icon" aria-hidden="true">
              {icon}
            </span>
            <b>{title}</b>
            <small>{task}</small>
            <span className="badge">Chưa có dữ liệu</span>
          </article>
        ))}
      </div>
      <section className="social-review-list">
        <h3>Người dùng đã chặn</h3>
        <p className="meta">API chưa kết nối. Danh sách chưa khả dụng.</p>
      </section>
    </>
  );
}
