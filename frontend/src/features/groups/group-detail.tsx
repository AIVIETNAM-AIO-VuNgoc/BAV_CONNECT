"use client";

import Link from "next/link";
import { useState } from "react";
import { ApiButton, EmptyState, Modal } from "@/components/ui";
import { services } from "@/services/api";
import { ConversationPane } from "@/features/chat/chat-screen";
import { GroupsScreen } from "./groups-screen";

export function GroupDetail({ id }: { id: string }) {
  const [showInfo, setShowInfo] = useState(false);
  services.community(id);
  return (
    <>
      <GroupsScreen>
        <ConversationPane key={id} onInfo={() => setShowInfo(true)} />
      </GroupsScreen>
      {showInfo && (
        <Modal title="Thông tin nhóm" onClose={() => setShowInfo(false)}>
          <EmptyState title="Danh sách thành viên chưa khả dụng" kind="star" />
          <div className="split-actions">
            <ApiButton operation="communities.join">Tham gia nhóm</ApiButton>
            <ApiButton
              operation="communities.leave"
              className="pixel-btn secondary"
            >
              Rời nhóm
            </ApiButton>
          </div>
          <Link href="/messages" className="text-btn">
            Mở hội thoại
          </Link>
        </Modal>
      )}
    </>
  );
}
