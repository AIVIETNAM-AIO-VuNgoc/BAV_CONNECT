import Link from "next/link";
import { PixelIcon } from "./ui";

export function ComposeChoices({ onSelect }: { onSelect?: () => void }) {
  return (
    <div className="social-create-options">
      {[
        [
          "/marketplace/new",
          "bag",
          "Đăng vật phẩm",
          "Mua bán, trao đổi, cho tặng",
        ],
        [
          "/posts/new?type=SHARE",
          "chat",
          "Đăng bài chia sẻ",
          "Học tập, tìm người, đời sống",
        ],
      ].map(([href, icon, title, subtitle]) => (
        <Link
          className="social-choice"
          key={href}
          href={href}
          onClick={onSelect}
        >
          <span className="social-choice-art" aria-hidden="true">
            <PixelIcon name={icon} className="social-choice-icon" />
          </span>
          <strong>{title}</strong>
          <small>{subtitle}</small>
        </Link>
      ))}
    </div>
  );
}
