"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { CampusSky } from "@/components/campus-sky";
import { ThemeButton } from "@/providers/theme-provider";

export function AuthShell({ children }: { children: ReactNode }) {
  useEffect(() => {
    document.body.classList.add("auth-route");
    return () => document.body.classList.remove("auth-route");
  }, []);
  const [paused, setPaused] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  return (
    <main
      className={`auth-shell ${paused ? "auth-paused" : ""}`}
      style={
        { "--px": `${pointer.x}px`, "--py": `${pointer.y}px` } as CSSProperties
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
          x: ((event.clientX - bounds.left) / bounds.width - 0.5) * 10,
          y: ((event.clientY - bounds.top) / bounds.height - 0.5) * 8,
        });
      }}
      onPointerLeave={() => setPointer({ x: 0, y: 0 })}
    >
      <div className="auth-backdrop" aria-hidden="true" />
      <div className="auth-glow" aria-hidden="true" />
      <CampusSky />
      <div
        className={`auth-floats ${paused ? "paused" : ""}`}
        aria-hidden="true"
      >
        {[0, 4, 1].map((index, position) => (
          <span
            key={index}
            className={`soft-icon auth-float auth-float-${["wifi", "book", "idea"][position]}`}
            style={
              {
                "--sx": `${(index % 3) * 50}%`,
                "--sy": `${Math.floor(index / 3) * 50}%`,
              } as CSSProperties
            }
          />
        ))}
        <span className="auth-float auth-float-mail auth-envelope" />
      </div>
      <header className="auth-header">
        <Link className="auth-brand" href="/">
          <img className="brand-logo" src="/assets/logo.png" alt="" />
          <span>BAVConnect</span>
        </Link>
        <div className="auth-header-actions">
          <button
            type="button"
            className="auth-round"
            onClick={() => setPaused(!paused)}
            aria-label={paused ? "Tiếp tục hoạt ảnh" : "Tạm dừng hoạt ảnh"}
            aria-pressed={paused}
          >
            {paused ? "▶" : "Ⅱ"}
          </button>
          <ThemeButton className="auth-round" />
          <Link className="auth-home" href="/">
            <img src="/assets/home.png" className="icon" alt="" /> Về trang chủ
          </Link>
        </div>
      </header>
      <section className="auth-stage">
        <div className="auth-card">
          <div>{children}</div>
          <p className="auth-demo-note">Chưa kết nối backend.</p>
        </div>
      </section>
    </main>
  );
}
