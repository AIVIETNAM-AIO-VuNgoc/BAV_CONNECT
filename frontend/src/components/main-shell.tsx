"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CampusFooter } from "./campus-footer";
import { ComposeChoices } from "./compose-choices";
import { MarketNavigation } from "./market-navigation";
import { ThemeButton } from "@/providers/theme-provider";
import { ApiButton, EmptyState, Modal, PixelIcon } from "./ui";

const navigation = [
  ["/", "Trang chủ"],
  ["/marketplace", "Marketplace"],
  ["/groups", "Cộng đồng"],
  ["/matching", "Ghép nối"],
  ["/about", "Giới thiệu"],
  ["/terms", "Điều khoản"],
];
const dock = [
  ["/", "home", "Trang chủ"],
  ["/marketplace", "bag", "Chợ"],
  ["/groups", "star", "Nhóm"],
  ["/messages", "chat", "Tin nhắn"],
  ["/profile", "avatar", "Tôi"],
];

export function MainShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [modal, setModal] = useState("");
  const [menu, setMenu] = useState<"account" | "notices" | null>(null);
  const [search, setSearch] = useState("");
  const [quickChat, setQuickChat] = useState(false);
  const [offline, setOffline] = useState(false);
  const [backTop, setBackTop] = useState(false);
  const dockPath = pathname.startsWith("/marketplace/")
    ? "/marketplace"
    : pathname.startsWith("/groups/")
      ? "/groups"
      : pathname.startsWith("/messages/")
        ? "/messages"
        : pathname.startsWith("/profile/") ||
            [
              "/notifications",
              "/favorites",
              "/trades",
              "/change-password",
            ].includes(pathname)
          ? "/profile"
          : pathname;
  const about = pathname === "/about";
  const standaloneError =
    pathname === "/system-error" || pathname === "/forbidden";
  useEffect(() => {
    const classes = {
      "about-route": about,
      "market-route": pathname === "/marketplace",
      "detail-route":
        pathname.startsWith("/marketplace/") && pathname !== "/marketplace/new",
      "mobile-inbox":
        pathname.startsWith("/messages") || pathname.startsWith("/groups"),
    };
    for (const [name, enabled] of Object.entries(classes))
      document.body.classList.toggle(name, enabled);
    return () => {
      for (const name of Object.keys(classes))
        document.body.classList.remove(name);
    };
  }, [pathname, about]);
  useEffect(() => {
    setModal("");
    setMenu(null);
    setQuickChat(false);
  }, [pathname]);
  useEffect(() => {
    if (about || standaloneError) return;
    const network = () => setOffline(!navigator.onLine);
    const scroll = () => setBackTop(window.scrollY > 550);
    const key = (event: KeyboardEvent) => {
      if (
        event.defaultPrevented ||
        (event.target instanceof HTMLElement && event.target.closest("dialog"))
      )
        return;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setModal("search");
      }
      if (event.key === "Escape") {
        setMenu(null);
        setQuickChat(false);
      }
    };
    network();
    scroll();
    window.addEventListener("online", network);
    window.addEventListener("offline", network);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("online", network);
      window.removeEventListener("offline", network);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("keydown", key);
    };
  }, [about, standaloneError]);
  if (standaloneError) return <main className="wrap">{children}</main>;
  if (about) return <>{children}</>;
  return (
    <>
      <header className="header">
        <div className="wrap header-inner">
          <Link className="brand" href="/" aria-label="BAV Connect - Trang chủ">
            <PixelIcon name="logo" className="brand-logo" />
            <div>
              BAV<span>Connect</span>
            </div>
          </Link>
          <nav className="nav">
            {navigation.map(([href, label]) =>
              href === "/marketplace" ? (
                <MarketNavigation
                  key={href}
                  active={pathname.startsWith(href)}
                />
              ) : (
                <Link
                  key={href}
                  href={href}
                  className={`nav-link ${pathname === href ? "active" : ""}`}
                  aria-current={pathname === href ? "page" : undefined}
                >
                  {label}
                </Link>
              ),
            )}
          </nav>
          <div className="head-actions">
            <button
              type="button"
              className="global-trigger"
              aria-label="Tìm kiếm"
              onClick={() => setModal("search")}
            >
              <span className="search-glyph">⌕</span>
              <span className="search-label">Tìm kiếm</span>
              <kbd>Ctrl K</kbd>
            </button>
            <ThemeButton />
            <Link
              href="/terms"
              className="iconbtn mobile-terms-link"
              aria-label="Điều khoản"
            >
              <PixelIcon name="books" />
            </Link>
            <Link
              href="/favorites"
              className="iconbtn desktop hide-tablet"
              title="Yêu thích"
              aria-label="Yêu thích"
            >
              <PixelIcon name="heart" />
            </Link>
            <Link
              href="/messages"
              className="iconbtn desktop"
              title="Tin nhắn"
              aria-label="Tin nhắn"
            >
              <PixelIcon name="chat" />
            </Link>
            <div
              className="nav-pop-anchor desktop"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setMenu(null);
              }}
            >
              <button
                className="iconbtn"
                aria-label="Thông báo"
                aria-expanded={menu === "notices"}
                onClick={() => setMenu(menu === "notices" ? null : "notices")}
              >
                <PixelIcon name="bell" />
              </button>
              {menu === "notices" && (
                <div className="nav-pop notice-pop">
                  <div className="pop-head">
                    <h3>Thông báo</h3>
                    <ApiButton
                      operation="notifications.markRead"
                      className="text-btn"
                    >
                      Đọc hết
                    </ApiButton>
                  </div>
                  <div className="notice-scroll">
                    <p className="meta">API chưa kết nối.</p>
                  </div>
                  <Link
                    className="text-btn full"
                    href="/notifications"
                    onClick={() => setMenu(null)}
                  >
                    Xem tất cả
                  </Link>
                </div>
              )}
            </div>
            <button
              type="button"
              className="pixel-btn small header-post desktop"
              aria-label="Đăng bài"
              onClick={() => setModal("compose")}
            >
              <span className="post-label">+ Đăng bài</span>
              <span className="post-symbol">+</span>
            </button>
            <div
              className="nav-pop-anchor desktop"
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget)) setMenu(null);
              }}
            >
              <button
                type="button"
                className="avatar"
                aria-label="Tài khoản"
                aria-expanded={menu === "account"}
                onClick={() => setMenu(menu === "account" ? null : "account")}
              >
                <img
                  className="person-avatar avatar-pixel icon"
                  src="/assets/avatars/pixel-1.png"
                  alt=""
                />
              </button>
              {menu === "account" && (
                <div className="nav-pop account-pop">
                  <div className="pop-head">
                    <b>Khách</b>
                  </div>
                  {[
                    ["/login", "Đăng nhập"],
                    ["/register", "Đăng ký"],
                    ["/profile", "Hồ sơ của tôi"],
                    ["/trades", "Giao dịch của tôi"],
                    ["/notifications", "Thông báo"],
                    ["/admin", "Quản trị"],
                  ].map(([href, label]) => (
                    <Link key={href} href={href} onClick={() => setMenu(null)}>
                      {label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      <main className="wrap native-main page-enter">
        <div className="demo">
          <span>
            <strong>● Bản trải nghiệm</strong> · API chưa kết nối
          </span>
        </div>
        {children}
      </main>
      <CampusFooter onHelp={() => setModal("help")} />
      {!pathname.startsWith("/groups") &&
        !pathname.startsWith("/messages") &&
        (quickChat ? (
          <aside
            className="floating-chat quick-chat quick-chat-list quick-enter"
            aria-label="Danh sách hội thoại nhanh"
          >
            <div className="floating-chat-head">
              <b>Tin nhắn</b>
              <button aria-label="Thu nhỏ" onClick={() => setQuickChat(false)}>
                −
              </button>
              <Link aria-label="Mở rộng" href="/messages">
                ⛶
              </Link>
              <button aria-label="Đóng" onClick={() => setQuickChat(false)}>
                ×
              </button>
            </div>
            <div className="quick-list-search">
              <input
                autoFocus
                type="search"
                aria-label="Tìm cuộc trò chuyện nhanh"
                placeholder="Tìm cuộc trò chuyện..."
              />
            </div>
            <div className="quick-conversation-list">
              <EmptyState title="Chưa có hội thoại" kind="chat" />
            </div>
          </aside>
        ) : (
          <button
            type="button"
            className="chat-launcher quick-launcher"
            aria-label="Mở hộp tin nhắn"
            onClick={() => setQuickChat(true)}
          >
            <span aria-hidden="true" className="soft-icon launcher-sprite" />
            <span className="quick-launcher-label">Tin nhắn</span>
          </button>
        ))}
      {backTop && (
        <button
          type="button"
          className="back-top"
          aria-label="Về đầu trang"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "auto"
                : "smooth",
            })
          }
        >
          ↑
        </button>
      )}
      <nav className="mobile-nav" aria-label="Điều hướng chính">
        <div className="mobile-dock">
          {dock.map(([href, icon, label]) => (
            <Link
              className={`dock-tab ${dockPath === href ? "active" : ""}`}
              key={href}
              href={href}
              aria-current={dockPath === href ? "page" : undefined}
            >
              {href === "/profile" ? (
                <img
                  className="person-avatar avatar-pixel icon"
                  src="/assets/avatars/pixel-1.png"
                  alt=""
                />
              ) : (
                <PixelIcon name={icon} />
              )}
              <span>{label}</span>
            </Link>
          ))}
        </div>
        <button
          type="button"
          className="dock-search"
          aria-label="Tìm kiếm"
          onClick={() => setModal("search")}
        >
          <PixelIcon name="search" />
        </button>
      </nav>
      {offline && (
        <aside className="network-banner" role="status">
          <PixelIcon name="laptop" />
          <span>Đang ngoại tuyến</span>
          <Link href="/offline">Chi tiết</Link>
        </aside>
      )}
      {modal && (
        <Modal
          title={
            {
              search: "Tìm kiếm BAV Connect",
              compose: "Tạo bài đăng",
              notices: "Thông báo",
              chat: "Tin nhắn",
              help: "Hướng dẫn giao dịch",
            }[modal] || ""
          }
          onClose={() => setModal("")}
        >
          {modal === "search" && (
            <>
              <div className="global-input">
                <span>⌕</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  data-initial-focus
                  aria-label="Tìm kiếm toàn cục"
                  placeholder="Vật phẩm, người dùng, nhóm..."
                  autoFocus
                />
                <kbd>Esc</kbd>
              </div>
              <div id="global-results">
                {(search.trim()
                  ? ["Vật phẩm", "Người dùng", "Cộng đồng"]
                  : ["Tìm gần đây"]
                ).map((label) => (
                  <section className="search-group" key={label}>
                    <h4>{label}</h4>
                    <p className="meta">
                      {search.trim()
                        ? "API chưa kết nối."
                        : "Chưa có lịch sử tìm kiếm."}
                    </p>
                  </section>
                ))}
                {search.trim() && (
                  <Link
                    className="pixel-btn full"
                    href={{
                      pathname: "/marketplace",
                      query: { q: search.trim() },
                    }}
                    onClick={() => setModal("")}
                  >
                    Tìm tất cả tại Marketplace
                  </Link>
                )}
              </div>
            </>
          )}
          {modal === "compose" && (
            <ComposeChoices onSelect={() => setModal("")} />
          )}

          {modal === "help" && (
            <div className="faq">
              {[
                [
                  "Mua bán hoặc trao đổi thế nào?",
                  "Kiểm tra mô tả, nhắn tin với người đăng và gửi đề nghị. Gặp trực tiếp ở địa điểm an toàn tại campus.",
                ],
                [
                  "Có thanh toán online không?",
                  "BAV Connect không xử lý thanh toán. Hai bên tự thống nhất giao dịch trực tiếp.",
                ],
                [
                  "Làm thế nào để xác nhận hoàn thành?",
                  "Chỉ xác nhận khi đã kiểm tra và nhận được vật phẩm. Cần xác nhận từ cả hai phía.",
                ],
                [
                  "Báo cáo bài đăng ở đâu?",
                  "Mở chi tiết vật phẩm và chọn Báo cáo. Chức năng gửi báo cáo đang chờ kết nối API.",
                ],
              ].map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
