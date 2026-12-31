"use client";

import { useEffect, useRef, useState } from "react";
import { termsSections } from "./terms-content";

const fold = (text: string) =>
  text
    .toLocaleLowerCase("vi")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
const titles = [
  "Sử dụng",
  "Marketplace",
  "Cộng đồng",
  "Riêng tư",
  "An toàn",
  "Kiểm duyệt",
];

export function TermsScreen() {
  const [query, setQuery] = useState("");
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(0);
  const scroll = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  useEffect(() => {
    const tab = tabs.current[active];
    const nav = tab?.parentElement;
    if (!tab || tab.hidden || !nav || nav.scrollWidth <= nav.clientWidth)
      return;
    const item = tab.getBoundingClientRect(),
      box = nav.getBoundingClientRect();
    if (item.left < box.left || item.right > box.right)
      nav.scrollTo({
        left:
          nav.scrollLeft + item.left - box.left + (item.width - box.width) / 2,
      });
  }, [active, query]);
  const sections = useRef<(HTMLElement | null)[]>([]);
  const matches = termsSections.map((section) =>
    fold([section.title, ...section.items.flat()].join(" ")).includes(
      fold(query.trim()),
    ),
  );
  function goTo(index: number) {
    const target = sections.current[index];
    const pane = scroll.current;
    if (target && pane)
      pane.scrollTo({
        top:
          pane.scrollTop +
          target.getBoundingClientRect().top -
          pane.getBoundingClientRect().top -
          13,
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
  }
  return (
    <div className="rulebook-layout rulebook-browser-layout">
      <div className="rulebook-device">
        <div className="rule-laptop">
          <div className="rule-laptop-lid">
            <span className="rule-camera" aria-hidden="true" />
            <div className="rule-screen rule-browser">
              <div className="rule-browser-tabbar">
                <div className="rule-window-lights" aria-hidden="true">
                  <span className="rule-light close">×</span>
                  <span className="rule-light minimize">−</span>
                  <span className="rule-light maximize">+</span>
                </div>
                <nav id="rule-nav" aria-label="Các tab điều khoản">
                  {termsSections.map((section, index) => (
                    <button
                      type="button"
                      key={section.id}
                      ref={(node) => {
                        tabs.current[index] = node;
                      }}
                      data-rule={section.id}
                      hidden={!matches[index]}
                      className={`rule-nav-item ${active === index ? "active" : ""}`}
                      aria-current={active === index ? "true" : "false"}
                      aria-label={section.title}
                      title={section.title}
                      onClick={() => goTo(index)}
                    >
                      <img src={`/assets/${section.icon}.png`} alt="" />
                      <span>{titles[index]}</span>
                    </button>
                  ))}
                </nav>
              </div>
              <div className="rule-browser-toolbar">
                <div className="rule-address">
                  <img src="/assets/logo.png" alt="" />
                  <span>BAV Connect</span>
                  <small>/ rulebook</small>
                </div>
                <label className="rule-search">
                  <span aria-hidden="true">⌕</span>
                  <input
                    id="rule-search"
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Tìm điều khoản..."
                    aria-label="Tìm điều khoản"
                  />
                </label>
                <span id="rule-progress-label" className="rule-percent">
                  {progress}%
                </span>
              </div>
              <div
                className="rule-progress"
                role="progressbar"
                aria-label="Tiến độ đọc"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
              >
                <i style={{ width: `${progress}%` }} />
              </div>
              {!matches.some(Boolean) && (
                <p id="rule-empty" role="status">
                  Không có mục phù hợp.
                </p>
              )}
              <article
                id="rule-scroll"
                className="rule-scroll"
                ref={scroll}
                tabIndex={0}
                aria-label="Nội dung điều khoản, cuộn để đọc"
                onScroll={(event) => {
                  const pane = event.currentTarget;
                  const maximum = pane.scrollHeight - pane.clientHeight;
                  const percent =
                    maximum > 0
                      ? Math.round((pane.scrollTop / maximum) * 100)
                      : 100;
                  setProgress(percent);
                  const top = pane.getBoundingClientRect().top;
                  let current = 0;
                  sections.current.forEach((section, index) => {
                    if (
                      section &&
                      section.getBoundingClientRect().top - top <= 55
                    )
                      current = index;
                  });
                  setActive(
                    percent === 100 ? termsSections.length - 1 : current,
                  );
                }}
              >
                <div className="rule-intro">
                  <img src="/assets/books.png" alt="" />
                  <h1>Sổ tay Campus</h1>
                  <p>
                    Đọc kỹ các quy tắc để cùng xây dựng một cộng đồng sinh viên
                    an toàn, văn minh.
                  </p>
                  <span>V1.0 · Dự thảo prototype</span>
                </div>
                {termsSections.map((section, index) => (
                  <section
                    key={section.id}
                    ref={(node) => {
                      sections.current[index] = node;
                    }}
                    id={`rule-${section.id}`}
                    className="rule-section"
                  >
                    <div className="rule-chapter">
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <h2>{section.title}</h2>
                    </div>
                    {section.items.map(([title, copy]) => (
                      <div className="rule-clause" key={title}>
                        <h3>{title}</h3>
                        <p>{copy}</p>
                      </div>
                    ))}
                  </section>
                ))}
                <div className="rule-end">
                  Bạn đã đọc đến cuối sổ tay.
                  <button
                    id="rule-top"
                    type="button"
                    onClick={() =>
                      scroll.current?.scrollTo({
                        top: 0,
                        behavior: matchMedia("(prefers-reduced-motion: reduce)")
                          .matches
                          ? "auto"
                          : "smooth",
                      })
                    }
                  >
                    Về đầu sổ tay
                  </button>
                </div>
              </article>
            </div>
          </div>
          <div className="rule-laptop-base" aria-hidden="true">
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}
