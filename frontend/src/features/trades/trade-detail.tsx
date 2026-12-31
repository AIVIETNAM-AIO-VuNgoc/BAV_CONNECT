"use client";

import { ApiButton, BackendNotice, PageHead } from "@/components/ui";
import { services } from "@/services/api";

export function TradeDetail({ id }: { id: string }) {
  services.trade(id);
  return (
    <>
      <PageHead title="Phiếu giao dịch" />
      <BackendNotice />
      <article className="receipt-card panel">
        <div className="receipt-head">
          <h2>Chi tiết giao dịch</h2>
          <small>{id}</small>
        </div>
        {["Vật phẩm", "Người đề nghị", "Giá trị", "Trạng thái"].map((label) => (
          <div className="receipt-row" key={label}>
            <span>{label}</span>
            <b>—</b>
          </div>
        ))}
        <ol className="timeline">
          {[
            "Đã gửi đề nghị",
            "Đã chấp nhận",
            "Hai bên xác nhận",
            "Hoàn thành",
          ].map((label) => (
            <li key={label}>{label}</li>
          ))}
        </ol>
        <div className="split-actions">
          <ApiButton operation="trades.accept">Chấp nhận</ApiButton>
          <ApiButton operation="trades.reject" className="pixel-btn secondary">
            Từ chối
          </ApiButton>
          <ApiButton operation="trades.confirm" className="pixel-btn secondary">
            Xác nhận đã nhận vật phẩm
          </ApiButton>
          <ApiButton operation="trades.cancel" className="text-btn">
            Hủy đề nghị
          </ApiButton>
        </div>
      </article>
    </>
  );
}
