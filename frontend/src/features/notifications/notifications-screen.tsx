"use client";

import { useState } from "react";
import { ApiButton, EmptyState, PageHead } from "@/components/ui";
import { services } from "@/services/api";

export function NotificationsScreen() {
  const [filter, setFilter] = useState("all");
  services.notifications();
  return (
    <>
      <PageHead title="Thông báo" subtitle="Cập nhật hoạt động của bạn.">
        <ApiButton
          operation="notifications.markRead"
          className="pixel-btn secondary"
        >
          Đánh dấu đã đọc
        </ApiButton>
      </PageHead>
      <div className="panel notice-page-list">
        <div className="notice-filters">
          {[
            ["all", "Tất cả"],
            ["unread", "Chưa đọc"],
            ["trade", "Giao dịch"],
            ["social", "Tương tác"],
            ["chat", "Tin nhắn"],
            ["listing", "Bài đăng"],
            ["system", "Hệ thống"],
          ].map(([key, label]) => (
            <button
              type="button"
              key={key}
              className={`filter ${filter === key ? "active" : ""}`}
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
            >
              {label}
            </button>
          ))}
        </div>
        <EmptyState className="compact" title="Chưa có thông báo" kind="bell" />
      </div>
    </>
  );
}
