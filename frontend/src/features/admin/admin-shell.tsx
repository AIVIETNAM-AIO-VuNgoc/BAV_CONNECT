"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";
import { ThemeButton } from "@/providers/theme-provider";

export const adminNavigation = [
  { href: "/admin", label: "Tổng quan", icon: "home" },
  {
    group: "QUẢN LÝ",
    href: "/admin/users",
    label: "Người dùng",
    icon: "avatar",
  },
  { href: "/admin/listings", label: "Vật phẩm", icon: "bag" },
  { href: "/admin/community", label: "Cộng đồng", icon: "chat" },
  { href: "/admin/social", label: "Bài viết", icon: "chat" },
  { href: "/admin/comments", label: "Bình luận", icon: "chat" },
  { href: "/admin/transactions", label: "Giao dịch", icon: "swap" },
  {
    group: "VẬN HÀNH",
    href: "/admin/reports",
    label: "Báo cáo vi phạm",
    icon: "bell",
  },
  { href: "/admin/categories", label: "Danh mục", icon: "books" },
  {
    group: "HỆ THỐNG",
    href: "/admin/audit",
    label: "Nhật ký hoạt động",
    icon: "calc",
  },
  { href: "/admin/settings", label: "Cài đặt", icon: "star" },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const sidebar = useRef<HTMLElement>(null);
  const [mobile, setMobile] = useState(false);
  const label =
    adminNavigation.find((item) => item.href === pathname)?.label || "Quản trị";
  useEffect(() => {
    const compact = matchMedia("(max-width: 760px)");
    const resize = () => {
      setMobile(compact.matches);
      if (!compact.matches) setOpen(false);
    };
    resize();
    compact.addEventListener("change", resize);
    document.body.classList.add("admin-route");
    return () => {
      compact.removeEventListener("change", resize);
      document.body.classList.remove("admin-route");
    };
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    document.body.classList.add("ac-drawer-open");
    const button = trigger.current;
    sidebar.current
      ?.querySelector<HTMLElement>('[aria-current="page"]')
      ?.focus();
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => {
      document.body.classList.remove("ac-drawer-open");
      button?.focus({ preventScroll: true });
      window.removeEventListener("keydown", close);
    };
  }, [open]);
  return (
    <div className="ac-shell">
      <aside
        ref={sidebar}
        id="admin-nav"
        aria-label="Điều hướng quản trị"
        inert={mobile && !open}
        className={`ac-sidebar ${open ? "ac-nav-open" : ""}`}
      >
        <Link
          className="ac-brand ac-brand-home"
          href="/"
          aria-label="BAV Connect – về trang sinh viên"
        >
          <img src="/assets/logo.png" alt="" />
          <div>
            <b>
              BAV<span>Connect</span>
            </b>
            <small>Admin Console</small>
          </div>
        </Link>
        <div className="ac-nav-caption">WORKSPACE</div>
        <nav>
          {adminNavigation.map((item) => (
            <Fragment key={item.href}>
              {item.group && <div className="ac-nav-caption">{item.group}</div>}
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className={`ac-nav ${pathname === item.href ? "selected" : ""}`}
                aria-current={pathname === item.href ? "page" : undefined}
              >
                <span className="ac-nav-icon">
                  <img
                    className="ac-pixel-icon"
                    src={`/assets/${item.icon}.png`}
                    alt=""
                  />
                </span>
                {item.label}
              </Link>
            </Fragment>
          ))}
        </nav>
        <div className="ac-sidebar-foot">
          <div className="ac-workspace-status">
            <i aria-hidden="true" />
            <span>BAV Connect Admin Workspace</span>
          </div>
          <Link className="ac-nav ac-return-student" href="/">
            <span className="ac-nav-icon">
              <img className="ac-pixel-icon" src="/assets/home.png" alt="" />
            </span>
            Về trang sinh viên
          </Link>
          <Link className="ac-nav ac-sidebar-logout" href="/login">
            <span className="ac-nav-icon ac-logout-icon" aria-hidden="true">
              ⇥
            </span>
            Đăng nhập
          </Link>
        </div>
      </aside>
      {open && (
        <button
          type="button"
          className="ac-mobile-shade"
          aria-label="Đóng menu quản trị"
          onClick={() => setOpen(false)}
        />
      )}
      <div className="ac-main" inert={open}>
        <header className="ac-header">
          <div className="ac-header-left">
            <button
              type="button"
              className="ac-btn ac-menu-btn"
              ref={trigger}
              aria-controls="admin-nav"
              aria-label="Menu quản trị"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              ☰
            </button>
            <span>Quản trị</span>
            <span className="ac-crumb">/</span>
            <b>{label}</b>
          </div>
          <div className="ac-header-right">
            <span className="ac-demo">
              <i aria-hidden="true" /> API chưa kết nối
            </span>
            <ThemeButton className="ac-theme-icon" />
            <img
              className="person-avatar avatar-pixel ac-admin-avatar"
              src="/assets/avatars/pixel-1.png"
              alt=""
            />
            <span className="ac-identity">
              <b>Khách</b>
              <small>Chưa đăng nhập</small>
            </span>
          </div>
        </header>
        <main className="ac-content">{children}</main>
      </div>
    </div>
  );
}
