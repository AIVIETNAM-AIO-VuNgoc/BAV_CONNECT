"use client";

import { RecordBoard } from "./record-board";
import Link from "next/link";
import { EmptyState, PageHead } from "@/components/ui";
import { services } from "@/services/api";

export function TradesScreen() {
  return (
    <>
      <PageHead
        title="Giao dịch của tôi"
        subtitle="Theo dõi đề nghị và xác nhận giao dịch."
      />
      <RecordBoard mode="trades" />
    </>
  );
}

export function MatchingScreen() {
  services.matching();
  return (
    <>
      <PageHead
        title="Smart Matching"
        subtitle="Ghép nối nhu cầu trao đổi trong cộng đồng."
      />
      <section className="matching-visual">
        <img src="/assets/match-voxel.png" alt="Ghép nối sách và máy tính" />
        <div>
          <h2>Hai nhu cầu, một kết nối.</h2>
          <p>Gợi ý dựa trên vật phẩm bạn có và vật phẩm bạn đang tìm.</p>
        </div>
      </section>
      <div className="panel">
        <EmptyState title="Chưa có gợi ý ghép nối" kind="swap">
          <Link className="pixel-btn secondary" href="/marketplace">
            Khám phá Marketplace
          </Link>
        </EmptyState>
      </div>
    </>
  );
}
