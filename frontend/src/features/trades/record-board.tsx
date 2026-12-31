"use client";

import Link from "next/link";
import { useState } from "react";
import { PixelArt } from "@/components/ui";
import {
  categoryChoices,
  listingKinds,
} from "@/features/marketplace/listing-form";

const listingStates = [
  ["ALL", "Tất cả"],
  ["ACTIVE", "Đang hiển thị"],
  ["RESERVED", "Giữ chỗ"],
  ["COMPLETED", "Hoàn thành"],
  ["HIDDEN", "Đã ẩn"],
  ["DELETED", "Đã xóa"],
];
const tradeStates = [
  ["ALL", "Tất cả"],
  ["pending", "Chờ phản hồi"],
  ["reserved", "Đã giữ chỗ"],
  ["confirming", "Đang xác nhận"],
  ["complete", "Hoàn thành"],
];

export function RecordBoard({ mode }: { mode: "trades" | "own" | "saved" }) {
  const trades = mode === "trades";
  const saved = mode === "saved";
  const prefix = trades ? "trade" : mode;
  const subject = trades
    ? "giao dịch"
    : saved
      ? "vật phẩm đã lưu"
      : "vật phẩm của tôi";
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [kind, setKind] = useState("ALL");
  const [category, setCategory] = useState("ALL");
  const [sort, setSort] = useState("newest");
  const dirty =
    query ||
    status !== "ALL" ||
    category !== "ALL" ||
    kind !== "ALL" ||
    sort !== "newest";
  function reset() {
    setQuery("");
    setStatus("ALL");
    setKind("ALL");
    setCategory("ALL");
    setSort("newest");
  }
  const empty = (
    <div className={`empty peg-empty${trades ? " receipt-empty" : ""}`}>
      <PixelArt kind={prefix} />
      <h3>
        {trades
          ? "Chưa có giao dịch"
          : saved
            ? "Chưa có vật phẩm đã lưu"
            : "Chưa có vật phẩm của bạn"}
      </h3>
      <p>
        {trades
          ? "Phiếu giao dịch sẽ xuất hiện tại đây khi bạn gửi đề nghị mua hoặc trao đổi."
          : saved
            ? "Nhấn trái tim trên vật phẩm để ghim vào bộ sưu tập của bạn."
            : "Hãy đăng vật phẩm đầu tiên để bắt đầu kết nối."}
      </p>
      <Link
        className="pixel-btn secondary small"
        href={mode === "own" ? "/marketplace/new" : "/marketplace"}
      >
        {trades
          ? "Tìm vật phẩm"
          : saved
            ? "Khám phá Marketplace"
            : "+ Đăng vật phẩm"}
      </Link>
    </div>
  );
  return (
    <section
      aria-label={
        trades
          ? "Danh sách giao dịch"
          : saved
            ? "Vật phẩm đã lưu"
            : "Vật phẩm của tôi"
      }
      className={`trade-workspace ${trades ? "" : "own-workspace"} ${saved ? "saved-workspace" : ""}`}
    >
      <div className="trade-controls">
        <div className={`trade-search-row ${trades ? "" : "own-search-row"}`}>
          <label className="trade-search">
            <span aria-hidden="true">⌕</span>
            <input
              type="search"
              id={`${prefix}-query`}
              aria-label={`Tìm ${subject}`}
              placeholder={
                trades
                  ? "Tìm mã giao dịch, vật phẩm, đối tác..."
                  : saved
                    ? "Tìm vật phẩm hoặc người đăng..."
                    : "Tìm tên hoặc mã vật phẩm..."
              }
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <label className="trade-select">
            <span>Loại giao dịch</span>
            <select
              id={`${prefix}-kind`}
              aria-label={trades ? "Loại giao dịch" : "Loại vật phẩm"}
              value={kind}
              onChange={(e) => setKind(e.target.value)}
            >
              <option value="ALL">Tất cả loại</option>
              {Object.entries(listingKinds).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          {!trades && (
            <label className="trade-select">
              <span>Danh mục</span>
              <select
                id={`${prefix}-category`}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="ALL">Tất cả danh mục</option>
                {categoryChoices.map((label) => (
                  <option key={label}>{label}</option>
                ))}
              </select>
            </label>
          )}
          <label className="trade-select">
            <span>Sắp xếp</span>
            <select
              id={`${prefix}-sort`}
              aria-label={`Sắp xếp ${subject}`}
              value={sort}
              onChange={(e) => setSort(e.target.value)}
            >
              <option value="newest">
                {saved ? "Mới lưu nhất" : "Mới nhất"}
              </option>
              <option value="oldest">
                {saved ? "Lưu lâu nhất" : "Cũ nhất"}
              </option>
              {!trades && (
                <>
                  <option value="low">Giá thấp đến cao</option>
                  <option value="high">Giá cao đến thấp</option>
                </>
              )}
            </select>
          </label>
        </div>
        <div
          id={`${prefix}-tabs`}
          className="trade-tabs"
          aria-label={`Lọc trạng thái ${subject}`}
        >
          {(trades ? tradeStates : listingStates)
            .filter(([key]) => !saved || key !== "DELETED")
            .map(([key, label]) => (
              <button
                type="button"
                key={key}
                aria-pressed={status === key}
                className={`trade-filter filter ${status === key ? "active" : ""}`}
                onClick={() => setStatus(key)}
              >
                {key !== "ALL" && (
                  <i
                    aria-hidden="true"
                    className={`trade-status-dot ${trades ? "trade" : "own"}-dot-${key}`}
                  />
                )}
                <span>{label}</span>
                <small className="pending-count" aria-label="Chưa có số liệu">
                  –
                </small>
              </button>
            ))}
        </div>
      </div>
      <div className="trade-results-meta">
        <span
          id={trades ? "trade-result-count" : `${prefix}-count`}
          role="status"
        >
          API chưa kết nối
        </span>
        {dirty && (
          <button
            type="button"
            id={`${prefix}-reset`}
            className="text-btn"
            onClick={reset}
          >
            Xóa bộ lọc
          </button>
        )}
      </div>
      <div id={`${prefix}-results`}>
        <div
          className={`pegboard ${trades ? "receipt-board" : saved ? "pegboard-saved" : "pegboard-own"}`}
        >
          {trades ? <div className="receipt-grid">{empty}</div> : empty}
        </div>
      </div>
    </section>
  );
}
