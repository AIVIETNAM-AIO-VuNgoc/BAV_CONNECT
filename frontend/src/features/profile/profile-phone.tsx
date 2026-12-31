"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { Modal } from "@/components/ui";
import { services } from "@/services/api";

const phoneGlyphs = {
  block: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m6 6 12 12" />
    </>
  ),
  edit: <path d="M12 20h9M16.7 3.3a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z" />,
  shield: (
    <path d="M12 22s8-3.8 8-11.5V5l-8-3-8 3v5.5C4 18.2 12 22 12 22z M9 12l2 2 4-4" />
  ),
  lock: (
    <>
      <rect x="5" y="10" width="14" height="11" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" />
    </>
  ),
  login: (
    <path d="M10 17l5-5-5-5m5 5H3m11-8h5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-5" />
  ),
  email: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  id: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="8" cy="10" r="2" />
      <path d="M5 16c.6-3 5.4-3 6 0m3-6h4m-4 4h4" />
    </>
  ),
  faculty: <path d="m2 9 10-5 10 5-10 5zm5 3v5c3 3 7 3 10 0v-5m5-3v6" />,
  cohort: <path d="m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5M3 16l9 5 9-5" />,
  check: <path d="m5 12 4 4L19 6" />,
  chevron: <path d="m9 6 6 6-6 6" />,
  chat: (
    <path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l2-4A8.5 8.5 0 1 1 21 11.5z M9 11h7m-7 4h4" />
  ),
  report: <path d="M5 21V4m0 1c5-5 9 5 15 0v10c-6 5-10-5-15 0" />,
};
function PhoneIcon({ name }: { name: keyof typeof phoneGlyphs | "major" }) {
  return (
    <svg
      className="phone-ui-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {phoneGlyphs[name === "major" ? "faculty" : name]}
    </svg>
  );
}
const personalActions = [
  ["Chỉnh sửa hồ sơ", "/profile/edit", "edit"],
  ["Xác minh email", "/verify-email", "check"],
  ["Bảo mật tài khoản", "/profile/security", "shield"],
  ["Đổi mật khẩu", "/change-password", "lock"],
  ["Đăng nhập", "/login", "login"],
] as const;
const publicActions = [
  ["Nhắn tin", "/messages", "chat"],
  ["Báo cáo", "/login", "report"],
  ["Chặn", "/login", "block"],
] as const;
const fields = [
  ["Email", "email"],
  ["Mã sinh viên", "id"],
  ["Khoa", "faculty"],
  ["Ngành", "major"],
  ["Khóa", "cohort"],
] as const;

export function ProfilePhone({ userId }: { userId?: string }) {
  const result = services.profile(userId);
  const profile = result.status === "ready" ? result.data : null;
  const name =
    profile?.display_name || (userId ? "Hồ sơ chưa khả dụng" : "Khách");
  const photo = profile?.avatar?.url;
  const preset = profile?.avatar_preset_path;
  const avatar =
    photo ||
    (preset ? "/" + preset.replace(/^\/+/, "") : "/assets/avatars/pixel-1.png");
  const cover = profile?.cover?.url;
  const [zoom, setZoom] = useState<"avatar" | "cover" | null>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const resetTilt = () => setTilt({ x: 0, y: 0 });
  const actions = userId
    ? publicActions
    : personalActions.filter(
        ([, , icon]) => icon !== "check" || !profile?.verified,
      );
  const values = {
    email: profile?.public_email,
    id: null,
    faculty: profile?.faculty_name,
    major: profile?.major_name,
    cohort: null,
  };
  const imageTitle = zoom === "cover" ? "Ảnh bìa" : "Ảnh đại diện";
  return (
    <>
      <section
        className="profile-phone-section"
        aria-label={userId ? "Thông tin hồ sơ" : "Thông tin của tôi"}
      >
        <div
          className="profile-phone"
          id={userId ? undefined : "profile-phone"}
          style={
            {
              "--rx": tilt.x + "deg",
              "--ry": tilt.y + "deg",
            } as CSSProperties
          }
          onPointerMove={(e) => {
            if (
              userId ||
              e.pointerType === "touch" ||
              matchMedia("(prefers-reduced-motion: reduce)").matches
            )
              return;
            const box = e.currentTarget.getBoundingClientRect();
            setTilt({
              x: -4 * ((e.clientY - box.top) / box.height - 0.5),
              y: 4 * ((e.clientX - box.left) / box.width - 0.5),
            });
          }}
          onPointerLeave={resetTilt}
          onPointerCancel={resetTilt}
        >
          <span className="phone-side-key left" />
          <span className="phone-side-key right" />
          <div
            className={`profile-phone-screen social-phone-screen own-phone-screen ${userId ? "public-phone-screen" : ""}`}
          >
            <div className="phone-island" aria-hidden="true">
              <i />
            </div>
            <div
              className="own-phone-scroll"
              tabIndex={0}
              role="region"
              aria-label="Thông tin và tác vụ hồ sơ"
            >
              <div className="own-phone-identity">
                {cover ? (
                  <button
                    type="button"
                    className="social-cover profile-image-open"
                    aria-label="Xem ảnh bìa đầy đủ"
                    aria-haspopup="dialog"
                    onClick={() => setZoom("cover")}
                  >
                    <img
                      src={cover}
                      alt=""
                      style={{
                        objectPosition: `${profile?.cover_x}% ${profile?.cover_y}%`,
                      }}
                    />
                  </button>
                ) : (
                  <div className="social-cover" aria-hidden="true" />
                )}
                <button
                  type="button"
                  className="own-phone-avatar profile-image-open"
                  aria-label="Xem ảnh đại diện đầy đủ"
                  aria-haspopup="dialog"
                  onClick={() => setZoom("avatar")}
                >
                  <img
                    src={avatar}
                    className={`person-avatar ${photo ? "avatar-photo" : "avatar-pixel"}`}
                    alt={`Ảnh đại diện của ${name}`}
                    style={
                      photo
                        ? {
                            objectPosition: `${profile?.avatar_x}% ${profile?.avatar_y}%`,
                          }
                        : undefined
                    }
                  />
                </button>
                <div className="own-phone-identity-copy">
                  <h2>{name}</h2>
                  {profile?.verified && (
                    <span className="own-phone-verified">
                      <PhoneIcon name="check" /> Đã xác minh
                    </span>
                  )}
                  <p className="own-phone-faculty">
                    {profile?.faculty_name || "Sinh viên BAV"}
                  </p>
                  <p className="profile-bio-short">
                    {profile?.bio || "Thành viên cộng đồng BAV Connect."}
                  </p>
                </div>
              </div>
              <div className="social-profile-stats">
                {["Bài viết", "Vật phẩm", "Đã giao dịch"].map((label) => (
                  <div key={label}>
                    <b aria-label="Chưa có số liệu">—</b>
                    <small>{label}</small>
                  </div>
                ))}
              </div>
              <div className="phone-actions">
                {actions.map(([label, href, icon], index) => (
                  <Link
                    key={icon}
                    href={href}
                    className={`phone-task ${index === 0 ? "phone-task-primary" : icon === "login" || icon === "block" ? "phone-task-danger" : ""}`}
                  >
                    <PhoneIcon name={icon} />
                    <span>{label}</span>
                    {index !== 0 && <PhoneIcon name="chevron" />}
                  </Link>
                ))}
              </div>
              <dl className="phone-fields">
                {fields
                  .filter(
                    ([, icon]) =>
                      !userId || (icon !== "id" && icon !== "cohort"),
                  )
                  .map(([label, icon]) => (
                    <div key={label}>
                      <dt>
                        <PhoneIcon name={icon} />
                        <span>{label}</span>
                      </dt>
                      <dd>{values[icon] || "Chưa cập nhật"}</dd>
                    </div>
                  ))}
              </dl>
            </div>
            <span className="phone-home-indicator" aria-hidden="true" />
          </div>
        </div>
      </section>
      {zoom && (
        <Modal
          className="profile-image-dialog"
          title={imageTitle}
          onClose={() => setZoom(null)}
        >
          <div className="profile-image-view">
            <img
              className={
                zoom === "avatar" && !photo ? "avatar-pixel" : undefined
              }
              src={zoom === "cover" ? cover : avatar}
              alt={`${imageTitle} của ${name}`}
            />
          </div>
        </Modal>
      )}
    </>
  );
}
