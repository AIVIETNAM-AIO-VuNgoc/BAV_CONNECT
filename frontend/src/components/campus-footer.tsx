import Link from "next/link";
import { PixelIcon } from "./ui";

const sections = [
  {
    title: "Khám phá",
    links: [
      ["/marketplace", "Marketplace"],
      ["/marketplace?type=EXCHANGE", "Trao đổi"],
      ["/groups", "Cộng đồng"],
      ["/matching", "Smart Matching"],
    ],
  },
  {
    title: "Tài khoản",
    links: [
      ["/profile", "Hồ sơ của tôi"],
      ["/messages", "Tin nhắn"],
      ["/favorites", "Vật phẩm đã lưu"],
      ["/trades", "Giao dịch của tôi"],
    ],
  },
] as const;

export function CampusFooter({ onHelp }: { onHelp: () => void }) {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <div className="footer-brand">
            <PixelIcon name="logo" className="brand-logo" />
            <b>BAV Connect</b>
          </div>
          <p>
            Không gian mua bán, trao đổi và kết nối dành cho cộng đồng sinh viên
            Học viện Ngân hàng.
          </p>
          <span className="footer-demo">
            <span className="green-dot" aria-hidden="true" />
            Bản trải nghiệm · API chưa kết nối
          </span>
        </div>
        {sections.map(({ title, links }) => (
          <div key={title}>
            <h3>{title}</h3>
            {links.map(([href, label]) => (
              <Link key={href} className="footer-link" href={href}>
                {label}
              </Link>
            ))}
          </div>
        ))}
        <div>
          <h3>Hỗ trợ</h3>
          <button
            type="button"
            className="footer-link"
            aria-haspopup="dialog"
            onClick={onHelp}
          >
            Hướng dẫn giao dịch
          </button>
          <Link className="footer-link" href="/terms">
            Điều khoản & chính sách
          </Link>
          <Link className="footer-link" href="/about">
            Về BAV Connect
          </Link>
          <Link className="footer-link" href="/admin">
            Quản trị
          </Link>
        </div>
      </div>
      <div className="wrap footer-bottom">
        <span>© 2026 BAV Connect · Dev Champion</span>
        <span>Được thiết kế cho sinh viên BAV.</span>
      </div>
    </footer>
  );
}
