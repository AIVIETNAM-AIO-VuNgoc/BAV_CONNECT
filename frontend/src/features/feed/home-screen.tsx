"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FeedScreen } from "./feed-screen";

export function HomeScreen() {
  const [paused, setPaused] = useState(false);
  const art = useRef<HTMLDivElement>(null);
  const [offscreen, setOffscreen] = useState(false);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setPaused(reduced.matches);
    apply();
    reduced.addEventListener("change", apply);
    const observer = new IntersectionObserver(([entry]) =>
      setOffscreen(!entry.isIntersecting),
    );
    if (art.current) observer.observe(art.current);
    return () => {
      observer.disconnect();
      reduced.removeEventListener("change", apply);
    };
  }, []);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="pixel-dot" /> Dành cho sinh viên BAV
          </div>
          <h1>
            Đồ cũ, chuyện mới.
            <br />
            <em>Kết nối nhiều hơn.</em>
          </h1>
          <p>
            Mua bán, trao đổi và tìm những người cùng chung nhu cầu. Mọi món đồ
            đều có thể bắt đầu một câu chuyện mới tại Học viện Ngân hàng.
          </p>
          <div className="hero-buttons">
            <Link href="/marketplace" className="pixel-btn">
              Khám phá Marketplace
            </Link>
            <Link href="/marketplace/new" className="pixel-btn secondary">
              + Đăng vật phẩm
            </Link>
          </div>
          <div className="hero-note">
            <span className="green-dot" /> Gặp gỡ trực tiếp tại campus
          </div>
        </div>
        <div
          ref={art}
          className={`hero-art ${paused ? "paused" : ""} ${offscreen ? "motion-outside" : ""}`}
          style={
            {
              "--mx": `${pointer.x}px`,
              "--my": `${pointer.y}px`,
            } as CSSProperties
          }
          onPointerMove={(event) => {
            if (
              paused ||
              event.pointerType === "touch" ||
              matchMedia("(prefers-reduced-motion: reduce)").matches
            )
              return;
            const bounds = event.currentTarget.getBoundingClientRect();
            setPointer({
              x: ((event.clientX - bounds.left) / bounds.width - 0.5) * 12,
              y: ((event.clientY - bounds.top) / bounds.height - 0.5) * 8,
            });
          }}
          onPointerLeave={() => setPointer({ x: 0, y: 0 })}
        >
          <div className="hero-orbit" />
          <div className="student-wrap">
            <img
              className="students"
              src="/assets/hero-voxel.png"
              alt="Nhóm sinh viên trao đổi sách và cùng học"
            />
          </div>
          {[0, 1, 2, 4, 3].map((index, position) => (
            <span
              key={index}
              className={`soft-icon floating f${position + 1}`}
              style={
                {
                  "--sx": `${(index % 3) * 50}%`,
                  "--sy": `${Math.floor(index / 3) * 50}%`,
                } as CSSProperties
              }
              aria-hidden="true"
            />
          ))}
          <button
            type="button"
            className="animation-control"
            aria-label="Tạm dừng hoặc tiếp tục hoạt ảnh"
            aria-pressed={paused}
            onClick={() => setPaused(!paused)}
          >
            {paused ? "▶" : "Ⅱ"}
          </button>
        </div>
      </section>
      <FeedScreen />
    </>
  );
}
