"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { BackendNotice, EmptyState, PageHead } from "@/components/ui";
import { backendMessage, services } from "@/services/api";

export const groupTopics = {
  TEAM: "Dự án & CLB",
  STUDY: "Học tập",
  FOUND: "Đời sống campus",
  HOBBY: "Sở thích",
  OTHER: "Khác",
};
export function GroupsScreen({ children }: { children?: ReactNode }) {
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("ALL");
  services.communities();
  return (
    <>
      <PageHead
        title="Cộng đồng BAV"
        subtitle="Tìm nhóm cùng sở thích, học tập và kết nối với sinh viên BAV."
      />
      <div
        className={`panel chat unified-chat community-workspace ${children ? "mobile-conversation" : ""}`}
      >
        <aside className="side conversation-sidebar community-sidebar">
          <div className="community-sidebar-title">
            <h3>Nhóm cộng đồng</h3>
          </div>
          <input
            id="group-search"
            type="search"
            aria-label="Tìm nhóm"
            placeholder="Tìm nhóm..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <div className="community-tabs">
            {[
              ["all", "Khám phá"],
              ["joined", "Đã tham gia"],
              ["mine", "Của tôi"],
            ].map(([key, label]) => (
              <button
                type="button"
                key={key}
                className={`filter ${key === filter ? "active" : ""}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="community-filter-row">
            <select
              aria-label="Chủ đề nhóm"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="ALL">Tất cả chủ đề</option>
              {Object.entries(groupTopics).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
            <Link
              className="pixel-btn full community-create"
              href="/groups/new"
            >
              + Tạo nhóm
            </Link>
          </div>
          <div className="community-list-label">
            {filter === "mine"
              ? "Nhóm của tôi"
              : filter === "joined"
                ? "Nhóm đã tham gia"
                : "Tất cả nhóm"}
          </div>
          <div className="community-list">
            <EmptyState title="Chưa có nhóm để hiển thị" kind="chat" />
          </div>
        </aside>
        {children ?? (
          <section className="chat-main community-preview">
            <div className="community-welcome">
              <img src="/assets/star.png" alt="" width="62" height="62" />
              <h2>Chọn một cộng đồng</h2>
              <p>Khám phá nhóm sinh viên hoặc tạo nhóm của riêng bạn.</p>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
export function GroupForm() {
  const [message, setMessage] = useState("");
  return (
    <>
      <form
        className="panel"
        onSubmit={(event) => {
          event.preventDefault();
          setMessage(backendMessage);
        }}
      >
        <label>
          Tên nhóm
          <input
            name="title"
            maxLength={70}
            minLength={2}
            required
            placeholder="Ví dụ: Cùng học lập trình BAV"
          />
        </label>
        <label>
          Chủ đề
          <select name="topic">
            {Object.entries(groupTopics).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Mô tả nhóm
          <textarea
            name="description"
            maxLength={300}
            required
            rows={4}
            placeholder="Nhóm dành cho ai? Mọi người có thể trao đổi gì?"
          />
        </label>
        <p className="group-form-note">
          Nhóm công khai: sinh viên có thể tìm thấy và tham gia để trò chuyện.
        </p>
        {message && <BackendNotice message={message} />}
        <button type="submit" className="pixel-btn full">
          Tạo nhóm
        </button>
      </form>
    </>
  );
}
