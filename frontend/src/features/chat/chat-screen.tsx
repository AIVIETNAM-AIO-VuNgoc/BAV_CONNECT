"use client";

import Link from "next/link";
import { useState, type ChangeEvent } from "react";
import { EmptyState, PageHead } from "@/components/ui";
import { backendMessage, services } from "@/services/api";

export function ChatScreen({
  conversationId,
  compact = false,
}: {
  conversationId?: string;
  compact?: boolean;
}) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  services.conversations();
  if (conversationId) services.messages(conversationId);
  return (
    <>
      {!compact && <PageHead title="Tin nhắn" />}
      <div
        className={`panel chat unified-chat ${conversationId ? "mobile-conversation" : ""} ${compact ? "chat-compact" : ""}`}
      >
        <aside className="side conversation-sidebar">
          <div className="conversation-heading">
            <h3>Cuộc trò chuyện</h3>
          </div>
          <input
            type="search"
            id="contact-search"
            placeholder="Tìm cuộc trò chuyện"
            aria-label="Tìm hội thoại"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <div className="conversation-tabs">
            {[
              ["all", "Tất cả"],
              ["direct", "Cá nhân"],
              ["groups", "Nhóm"],
            ].map(([key, label]) => (
              <button
                type="button"
                key={key}
                className={`filter ${filter === key ? "active" : ""}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="conversation-list">
            <EmptyState title="Chưa có hội thoại" kind="chat" />
          </div>
        </aside>
        <ConversationPane conversationId={conversationId} />
      </div>
    </>
  );
}

export function ConversationPane({
  conversationId,
  onInfo,
}: {
  conversationId?: string;
  onInfo?: () => void;
}) {
  const group = Boolean(onInfo);
  const [text, setText] = useState("");
  const [menu, setMenu] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [attachment, setAttachment] = useState("");
  const [message, setMessage] = useState("");
  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) setMessage("Tệp tối đa 2 MB.");
    else {
      setMessage("");
      setAttachment(file.name);
    }
    setMenu("");
  }
  return (
    <section className="chat-main">
      <header className="chat-person">
        {(conversationId || group) && (
          <Link
            href={group ? "/groups" : "/messages"}
            className="mobile-chat-back"
            aria-label={group ? "Về danh sách nhóm" : "Về danh sách tin nhắn"}
          >
            ‹
          </Link>
        )}
        <div className="grow">
          <b>
            {group
              ? "Nhóm cộng đồng"
              : conversationId
                ? "Hội thoại"
                : "Tin nhắn"}
          </b>
          <small>Chưa kết nối backend</small>
        </div>
        {group && (
          <button
            type="button"
            className="text-btn group-chat-info"
            aria-label="Thông tin nhóm"
            onClick={onInfo}
          >
            ⓘ
          </button>
        )}
        <button
          className="text-btn chat-search-btn"
          type="button"
          aria-expanded={searchOpen}
          aria-label="Tìm trong hội thoại"
          onClick={() => setSearchOpen(!searchOpen)}
        >
          ⌕
        </button>
      </header>
      {searchOpen && (
        <input
          type="search"
          aria-label="Tìm tin nhắn"
          id="chat-search"
          autoFocus
          placeholder="Tìm trong hội thoại..."
        />
      )}
      <div id="chat-body" className="chat-body">
        <EmptyState
          title={
            group
              ? "Hội thoại nhóm chưa khả dụng"
              : conversationId
                ? "Tin nhắn chưa khả dụng"
                : "Chọn hội thoại để bắt đầu"
          }
          kind="chat"
          className="compact"
        />
      </div>
      <div
        className="composer-wrap"
        onKeyDown={(e) => {
          if (e.key === "Escape") setMenu("");
        }}
      >
        {attachment && (
          <div className="reply-preview">
            <span>{attachment}</span>
            <button
              type="button"
              aria-label="Bỏ tệp đính kèm"
              onClick={() => setAttachment("")}
            >
              ×
            </button>
          </div>
        )}
        {menu === "attach" && (
          <div className="attach-menu">
            <label className="attachment-choice">
              ▧<span>Ảnh</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={chooseFile}
                aria-label="Chọn ảnh"
              />
            </label>
            <button type="button" onClick={() => setMenu("stickers")}>
              ☺<span>Sticker</span>
            </button>
            <button type="button" onClick={() => setMenu("voice")}>
              ♩<span>Voice</span>
            </button>
            <label className="attachment-choice">
              ▤<span>Tệp</span>
              <input type="file" onChange={chooseFile} aria-label="Chọn tệp" />
            </label>
            <button
              type="button"
              onClick={() => {
                setMessage(backendMessage);
                setMenu("");
              }}
            >
              ▣<span>Vật phẩm</span>
            </button>
          </div>
        )}
        {menu === "voice" && (
          <div className="voice-control">
            <div className="voice-status">
              <span>Ghi âm tối đa 30 giây</span>
              <small>Chưa kết nối dịch vụ tin nhắn.</small>
            </div>
            <button
              className="pixel-btn secondary small"
              type="button"
              onClick={() => setMenu("")}
            >
              Hủy
            </button>
          </div>
        )}
        {menu === "stickers" && (
          <div className="attach-menu sticker-menu">
            {["😊", "❤️", "👍", "🎉", "📚", "💚", "😂", "🙌"].map((emoji) => (
              <button
                type="button"
                key={emoji}
                aria-label={`Sticker ${emoji}`}
                onClick={() => {
                  setText((current) =>
                    (current + emoji).length <= 2000
                      ? current + emoji
                      : current,
                  );
                  setMenu("");
                }}
              >
                {emoji}
              </button>
            ))}
          </div>
        )}
        <form
          id="chat-form"
          onSubmit={(event) => {
            event.preventDefault();
            setMessage(backendMessage);
          }}
        >
          <button
            type="button"
            className={`add-chat ${menu ? "open" : ""}`}
            aria-label="Thêm nội dung"
            aria-expanded={!!menu}
            onClick={() => setMenu(menu ? "" : "attach")}
          >
            +
          </button>
          <input
            name="text"
            maxLength={2000}
            autoComplete="off"
            required={!attachment}
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Nhập tin nhắn..."
            aria-label="Nội dung tin nhắn"
          />
          <button type="submit" className="send-chat" aria-label="Gửi tin nhắn">
            Gửi
          </button>
        </form>
        <div className="chat-caption" role="status">
          {message || "API chưa kết nối. Tin nhắn chưa được gửi."}
        </div>
      </div>
    </section>
  );
}
