"use client";

import Link from "next/link";

const content = {
  "404": [
    "Không tìm thấy tín hiệu",
    "Trang bạn đang tìm có thể đã di chuyển hoặc không còn tồn tại.",
    "search",
  ],
  "403": [
    "Kết nối bị giới hạn",
    "Bạn không có quyền truy cập khu vực này. Hãy trở về campus hoặc đăng nhập tài khoản phù hợp.",
    "star",
  ],
  "500": [
    "Kết nối gặp trục trặc",
    "Đã xảy ra lỗi khi hiển thị trang. Thử tải lại để tiếp tục.",
    "calc",
  ],
  offline: [
    "Tạm thời mất kết nối",
    "Kiểm tra kết nối mạng để tiếp tục sử dụng BAV Connect.",
    "laptop",
  ],
};
export function StatusScreen({
  code,
  onRetry,
}: {
  code: keyof typeof content;
  onRetry?: () => void;
}) {
  const [title, description, icon] = content[code];
  return (
    <section className="signal-error" role="status">
      <div className="signal-scene" aria-hidden="true">
        <span className="signal-orbit" />
        <img
          className="signal-person"
          src="/assets/avatars/pixel-3.png"
          alt=""
        />
        <span className="signal-icon">
          <img src={`/assets/${icon}.png`} alt="" />
        </span>
        <i />
        <b />
      </div>
      <span className="signal-code">
        {code === "offline" ? "OFFLINE" : code}
      </span>
      <h1>{title}</h1>
      <p>{description}</p>
      <div className="signal-actions">
        <Link className="pixel-btn" href="/">
          Kết nối lại với Campus
        </Link>
        {code === "403" && (
          <Link className="pixel-btn secondary" href="/login">
            Đăng nhập
          </Link>
        )}
        {(code === "500" || code === "offline") && (
          <button
            className="pixel-btn secondary"
            type="button"
            onClick={onRetry ?? (() => window.location.reload())}
          >
            {code === "offline" ? "Kiểm tra lại" : "Thử lại"}
          </button>
        )}
      </div>
    </section>
  );
}
