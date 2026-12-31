"use client";

import Link from "next/link";
import { useState } from "react";
import { EmptyState, Modal, PageHead } from "@/components/ui";
import { services } from "@/services/api";
import {
  categoryChoices,
  marketConditions,
  listingKinds,
} from "./listing-form";

export function MarketplaceScreen({
  initialType = "ALL",
  initialQuery = "",
  initialCategory,
  initialCondition,
  initialSort,
  initialPrice,
}: {
  initialType?: string;
  initialQuery?: string;
  initialCategory?: string;
  initialCondition?: string;
  initialSort?: string;
  initialPrice?: string;
}) {
  const [type, setType] = useState(
    ["SALE", "EXCHANGE", "GIVEAWAY"].includes(initialType)
      ? initialType
      : "ALL",
  );
  const [category, setCategory] = useState(
    initialCategory && categoryChoices.includes(initialCategory)
      ? initialCategory
      : "Tất cả",
  );
  const [condition, setCondition] = useState(
    initialCondition && marketConditions.includes(initialCondition)
      ? initialCondition
      : "Tất cả",
  );
  const [query, setQuery] = useState(initialQuery);
  const [min, setMin] = useState(
    initialPrice === "mid" ? "100000" : initialPrice === "over" ? "500000" : "",
  );
  const [max, setMax] = useState(
    initialPrice === "mid"
      ? "500000"
      : initialPrice === "under"
        ? "100000"
        : "",
  );
  const [sort, setSort] = useState(
    initialSort === "low" || initialSort === "high" ? initialSort : "new",
  );
  const [view, setView] = useState("grid");
  const [mobileFilters, setMobileFilters] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [error, setError] = useState("");
  const resource = services.listings();
  function clear() {
    setType("ALL");
    setCategory("Tất cả");
    setCondition("Tất cả");
    setQuery("");
    setMin("");
    setMax("");
    setSort("new");
    setError("");
  }
  const chips: { label: string; remove: () => void }[] = [];
  if (type !== "ALL")
    chips.push({
      label: listingKinds[type as keyof typeof listingKinds],
      remove: () => setType("ALL"),
    });
  if (category !== "Tất cả")
    chips.push({ label: category, remove: () => setCategory("Tất cả") });
  if (condition !== "Tất cả")
    chips.push({ label: condition, remove: () => setCondition("Tất cả") });
  if (min || max)
    chips.push({
      label: `${min || "0"} – ${max || "∞"}₫`,
      remove: () => {
        setMin("");
        setMax("");
        setError("");
      },
    });
  if (query) chips.push({ label: `“${query}”`, remove: () => setQuery("") });
  const fields = (
    <>
      <label>Danh mục</label>
      <div className="category-options">
        {["Tất cả", ...categoryChoices].map((label) => (
          <button
            key={label}
            type="button"
            className={category === label ? "active" : ""}
            aria-pressed={category === label}
            onClick={() => setCategory(label)}
          >
            {label}
          </button>
        ))}
      </div>
      <label>
        Tình trạng
        <select
          value={condition}
          onChange={(event) => setCondition(event.target.value)}
        >
          {["Tất cả", ...marketConditions].map((label) => (
            <option key={label}>{label}</option>
          ))}
        </select>
      </label>
      <label>Khoảng giá (₫)</label>
      <div className="price-fields">
        <input
          type="number"
          min="0"
          aria-label="Từ"
          placeholder="Từ"
          value={min}
          onChange={(event) => setMin(event.target.value)}
        />
        <input
          type="number"
          min="0"
          aria-label="Đến"
          placeholder="Đến"
          value={max}
          onChange={(event) => setMax(event.target.value)}
        />
      </div>
      <button
        type="button"
        className="pixel-btn full"
        onClick={() => {
          if (Number(min) < 0 || Number(max) < 0) {
            setError("Khoảng giá phải lớn hơn hoặc bằng 0.");
            return;
          }
          if (min && max && Number(min) > Number(max)) {
            setError("Giá tối thiểu phải nhỏ hơn hoặc bằng giá tối đa.");
            return;
          }
          setError("");
          setMobileFilters(false);
        }}
      >
        Áp dụng
      </button>
      <button type="button" className="text-btn full" onClick={clear}>
        Xóa bộ lọc
      </button>
      <p role="alert" className="field-error">
        {error}
      </p>
    </>
  );
  return (
    <>
      <PageHead
        title={"Chợ sinh viên"}
        subtitle="Khám phá vật phẩm từ cộng đồng sinh viên."
      >
        <Link href="/marketplace/new" className="pixel-btn">
          + Đăng vật phẩm
        </Link>
      </PageHead>
      <div className="market-controls">
        <div className="toolbar market-toolbar">
          <div className="search-field">
            <span>⌕</span>
            <input
              className="search"
              type="search"
              placeholder="Tìm giáo trình, máy tính, tai nghe..."
              aria-label="Tìm vật phẩm"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <select
            aria-label="Sắp xếp"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option value="new">Mới nhất</option>
            <option value="low">Giá thấp đến cao</option>
            <option value="high">Giá cao đến thấp</option>
          </select>
          <button
            className="pixel-btn secondary mobile-filter"
            type="button"
            onClick={() => setMobileFilters(true)}
          >
            Bộ lọc
          </button>
        </div>
        <div className="toolbar filter-tabs">
          {[
            ["ALL", "Tất cả"],
            ...Object.entries(listingKinds).filter(([key]) => key !== "WANTED"),
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={`filter ${type === key ? "active" : ""}`}
              aria-pressed={type === key}
              onClick={() => setType(key)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div
        className={`market-layout ${collapsed ? "market-filter-collapsed" : ""}`}
      >
        <aside className="side filter-side">
          <button
            className="filter-collapse"
            type="button"
            aria-expanded={!collapsed}
            onClick={() => setCollapsed(!collapsed)}
          >
            <span>Bộ lọc</span> <span>{collapsed ? "›" : "⌃"}</span>
          </button>
          {!collapsed && <div className="filter-fields">{fields}</div>}
        </aside>
        <section className="grow" id="market-results">
          {chips.length > 0 && (
            <div className="chips">
              {chips.map(({ label, remove }) => (
                <button
                  key={label}
                  className="chip"
                  type="button"
                  onClick={remove}
                  aria-label={`Bỏ lọc ${label}`}
                >
                  {label} ×
                </button>
              ))}
              <button className="text-btn" type="button" onClick={clear}>
                Xóa tất cả
              </button>
            </div>
          )}
          <div className="results-head">
            <span>
              {resource.status === "unavailable"
                ? "Dữ liệu chưa khả dụng"
                : `${resource.data.items.length} vật phẩm`}
            </span>
            <div className="view-toggle">
              <button
                type="button"
                aria-label="Dạng lưới"
                className={view === "grid" ? "active" : ""}
                aria-pressed={view === "grid"}
                onClick={() => setView("grid")}
              >
                ▦
              </button>
              <button
                type="button"
                aria-label="Dạng danh sách"
                className={view === "list" ? "active" : ""}
                aria-pressed={view === "list"}
                onClick={() => setView("list")}
              >
                ☰
              </button>
            </div>
          </div>
          <div
            className={`pegboard ${type === "EXCHANGE" ? "pegboard-exchange" : ""} ${view === "list" ? "pegboard-list" : ""}`}
          >
            <div className="products peg-products">
              <EmptyState
                className="peg-empty"
                kind="bag"
                title="Chưa có vật phẩm để hiển thị"
              />
            </div>
          </div>
        </section>
      </div>
      {mobileFilters && (
        <Modal
          className="bottom-sheet"
          title="Bộ lọc"
          onClose={() => setMobileFilters(false)}
        >
          {fields}
        </Modal>
      )}
    </>
  );
}
