"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  categoryChoices,
  marketConditions,
} from "@/features/marketplace/listing-form";

const groups = [
  {
    label: "Loại giao dịch",
    field: "type",
    options: [
      ["ALL", "Tất cả vật phẩm", "bag"],
      ["SALE", "Mua bán", "bag"],
      ["EXCHANGE", "Trao đổi", "swap"],
      ["GIVEAWAY", "Miễn phí", "heart"],
    ],
  },
  {
    label: "Danh mục",
    field: "category",
    options: categoryChoices.map((label, index) => [
      label,
      label,
      ["books", "calc", "laptop", "bag", "racket", "headphones"][index],
    ]),
  },
  {
    label: "Tình trạng",
    field: "condition",
    options: marketConditions.map((label) => [label, label]),
  },
];
export function MarketNavigation({ active }: { active: boolean }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLAnchorElement>(null);
  const firstOption = useRef<HTMLAnchorElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const focusOnOpen = useRef(false);
  function show() {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  }
  function close() {
    window.clearTimeout(closeTimer.current);
    focusOnOpen.current = false;
    setOpen(false);
  }
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);
  useEffect(() => {
    if (open && focusOnOpen.current) {
      firstOption.current?.focus();
      focusOnOpen.current = false;
    }
  }, [open]);
  function option(field: string, key: string, label: string, icon?: string) {
    return (
      <Link
        key={key}
        ref={key === "ALL" ? firstOption : undefined}
        className="market-nav-item"
        href={{ pathname: "/marketplace", query: { [field]: key } }}
        onClick={close}
      >
        {icon && (
          <img className="market-nav-icon" src={`/assets/${icon}.png`} alt="" />
        )}
        <span>{label}</span>
      </Link>
    );
  }
  return (
    <div
      className={`market-nav-anchor ${open ? "open" : ""}`}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") show();
      }}
      onPointerLeave={() => {
        window.clearTimeout(closeTimer.current);
        closeTimer.current = window.setTimeout(close, 110);
      }}
      onFocus={show}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) close();
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          trigger.current?.focus();
          close();
        }
        if (e.key === "ArrowDown" && e.target === trigger.current) {
          e.preventDefault();
          if (open) firstOption.current?.focus();
          else {
            focusOnOpen.current = true;
            show();
          }
        }
      }}
    >
      <Link
        ref={trigger}
        href="/marketplace"
        className={`market-nav-main ${active ? "active" : ""}`}
        aria-expanded={open}
        aria-controls="market-nav-popup"
        onClick={close}
      >
        Marketplace
      </Link>
      <div className="market-nav-popup" id="market-nav-popup" hidden={!open}>
        <div className="market-nav-columns">
          {groups.map((group) => (
            <section key={group.field}>
              <h3>{group.label}</h3>
              {group.options.map(([key, label, icon]) =>
                option(group.field, key, label, icon),
              )}
              {group.field === "condition" && (
                <>
                  <h3 className="market-nav-subheading">Khoảng giá</h3>
                  {[
                    ["under", "Đến 100.000đ"],
                    ["mid", "100.000–500.000đ"],
                    ["over", "Từ 500.000đ"],
                  ].map(([key, label]) => option("price", key, label))}
                </>
              )}
            </section>
          ))}
        </div>
        <div className="market-nav-bottom">
          <span>Sắp xếp</span>
          {[
            ["new", "Mới nhất"],
            ["low", "Giá thấp đến cao"],
            ["high", "Giá cao đến thấp"],
          ].map(([key, label]) => option("sort", key, label))}
        </div>
      </div>
    </div>
  );
}
