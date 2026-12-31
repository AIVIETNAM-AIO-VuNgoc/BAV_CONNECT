"use client";

import { useState } from "react";
import { ApiButton, BackendNotice, EmptyState, Modal } from "@/components/ui";
import { backendMessage, services } from "@/services/api";

const actions = [
  [
    "like",
    "Thích",
    "M7 10v11H3V10zM7 10l4-7c1-2 4-1 4 1v5h4a2 2 0 0 1 2 2l-2 8a2 2 0 0 1-2 2H7",
  ],
  [
    "comment",
    "Bình luận",
    "M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.7-.8L3 21l1.8-5.5A8.5 8.5 0 1 1 21 11.5Z",
  ],
  [
    "message",
    "Nhắn tin",
    "M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-3.7-.8L3 21l1.8-5.5A8.5 8.5 0 1 1 21 11.5ZM8 13l3-3 3 2 3-3",
  ],
  ["save", "Lưu", "M6 4h12v17l-6-4-6 4z"],
  ["share", "Chia sẻ", "M13 4l8 7-8 7v-4c-5 0-8 2-10 6 0-9 4-13 10-13z"],
] as const;

export function PostDetail({ id }: { id: string }) {
  const [comments, setComments] = useState(false);
  const [menu, setMenu] = useState(false);
  const [message, setMessage] = useState("");
  services.post(id);
  return (
    <div className="social-single">
      <div className="social-board">
        <article className="social-post">
          <span className="social-pin" aria-hidden="true" />
          <header className="social-post-header">
            <b className="social-who">Chi tiết bài viết</b>
            <button
              className="social-menu"
              type="button"
              aria-label="Tùy chọn bài viết"
              onClick={() => setMenu(true)}
            >
              ···
            </button>
          </header>
          <EmptyState
            className="compact"
            title="Bài viết chưa khả dụng"
            kind="books"
          />
          <div className="social-actions social-actions-compact">
            {actions.map(([key, label, path]) => (
              <button
                key={key}
                type="button"
                className={`social-action social-action-${key}`}
                aria-label={label}
                aria-expanded={key === "comment" ? comments : undefined}
                onClick={() => {
                  if (key === "comment") setComments(!comments);
                  else setMessage(backendMessage);
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.65"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d={path} />
                </svg>
                <span className="social-action-label">{label}</span>
              </button>
            ))}
          </div>
          {comments && (
            <section className="social-comments">
              <div className="social-comments-head">
                <b>Bình luận</b>
              </div>
              <p className="social-muted">Chưa kết nối để tải bình luận.</p>
              <form
                className="social-comment-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  setMessage(backendMessage);
                }}
              >
                <div className="social-input-row">
                  <img
                    className="social-avatar-img"
                    src="/assets/avatars/pixel-1.png"
                    alt=""
                  />
                  <input
                    required
                    maxLength={600}
                    name="text"
                    placeholder="Viết bình luận..."
                    aria-label="Viết bình luận"
                  />
                  <button type="submit" className="pixel-btn small">
                    Gửi
                  </button>
                </div>
              </form>
            </section>
          )}
          {message && <BackendNotice message={message} />}
        </article>
      </div>
      {menu && (
        <Modal title="Tùy chọn bài viết" onClose={() => setMenu(false)}>
          <ApiButton
            className="pixel-btn secondary full"
            operation="reports.create"
          >
            Báo cáo bài viết
          </ApiButton>
        </Modal>
      )}
    </div>
  );
}
