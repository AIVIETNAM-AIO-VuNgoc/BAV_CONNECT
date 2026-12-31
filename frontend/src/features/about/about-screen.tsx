"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { aboutContent } from "./about-content";
import { Mark, StoryDevice } from "./story-device";
import { drawWorld } from "./story-canvas";
import {
  createLayout,
  finalStep,
  initialLayout,
  nodeStyle,
  sceneAt,
  steps,
  type View,
} from "./story-world";
import { useStoryMotion } from "./use-story-motion";
import { useStoryAudio } from "./use-story-audio";

function SoundIcon({ off = false }: { off?: boolean }) {
  return (
    <span className={off ? "sound-off" : "sound-on"}>
      <svg
        viewBox="0 0 24 24"
        width="22"
        height="22"
        fill="none"
        aria-hidden="true"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 9v6h4l5 4V5L7 9H3Z" fill="currentColor" stroke="none" />
        {off ? (
          <>
            <path d="M16 9l5 6m0-6-5 6" stroke="#f0a2ad" />
            <path d="M3 3l18 18" stroke="#f0a2ad" />
          </>
        ) : (
          <path d="M16 8a6 6 0 010 8m3-11a10 10 0 010 14" />
        )}
      </svg>
    </span>
  );
}

function useViewport() {
  const viewport = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<View>({ w: 0, h: 0, dpr: 1 });
  const [layout, setLayout] = useState(initialLayout);
  useLayoutEffect(() => {
    const node = viewport.current;
    if (!node) return;
    setLayout(createLayout());
    const measure = () => {
      const { width: w, height: h } = node.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, w < 840 ? 1.35 : 1.75);
      setView((last) =>
        last.w === w && last.h === h && last.dpr === dpr ? last : { w, h, dpr },
      );
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);
  return { viewport, view, layout };
}

const devices = [undefined, ...aboutContent.members];
export function AboutScreen() {
  const audio = useStoryAudio();
  const { frame, wake, screen, icon, gestures, advance, bounds } =
    useStoryMotion(audio);
  const { viewport, view, layout } = useViewport();
  const links = useRef<HTMLCanvasElement>(null),
    signal = useRef<HTMLCanvasElement>(null);
  const scene = sceneAt(frame, layout, view);
  const canvasSize = {
    width: Math.round(view.w * view.dpr),
    height: Math.round(view.h * view.dpr),
  };
  useLayoutEffect(() => {
    const back = links.current?.getContext("2d");
    const front = signal.current?.getContext("2d");
    if (view.w && view.h && back && front)
      drawWorld(back, front, layout, view, scene);
  }, [layout, scene, view]);

  const { index, t, moving } = frame;
  const step = steps[index];
  const kind = moving && "kind" in step ? step.kind : null;
  const progress = (moving ? index - 1 + t : index) / finalStep;
  const prompt =
    kind === "flight"
      ? "Theo tín hiệu đến " +
        (aboutContent.members[step.node - 1]?.name ?? "BAV Connect")
      : moving
        ? ""
        : step.prompt;
  const label =
    kind === "flight"
      ? "Đang truyền tín hiệu Wi-Fi…"
      : kind === "open"
        ? "Đang mở ứng dụng…"
        : kind === "zoom"
          ? "Đang mở hồ sơ…"
          : moving
            ? step.label
            : `${Math.round(progress * 100)}% · ${step.label}`;
  const { playing, waiting, target } = audio.state;
  const soundLabel = playing ? "Tắt âm thanh" : "Bật âm thanh";
  const finale = !moving && scene.mode === "final";

  return (
    <main
      className="about-story"
      id="about-story"
      aria-label="Hành trình BAV Connect"
      {...gestures}
    >
      <section className="story-stage">
        <header className="story-header">
          <Link className="story-exit" href="/">
            <span aria-hidden="true">←</span> Về trang chủ
          </Link>
          <div className="story-header-actions">
            <button
              className="story-sound"
              type="button"
              onClick={audio.toggle}
              disabled={!!target}
              aria-busy={target ? true : undefined}
              data-target={target}
              data-transition={target ? true : undefined}
              data-waiting={waiting || undefined}
              aria-pressed={playing}
              aria-label={soundLabel}
              title={
                waiting ? "Bấm hoặc tương tác để bật âm thanh" : soundLabel
              }
            >
              <SoundIcon off />
              <SoundIcon />
            </button>
          </div>
        </header>
        <div className="story-content story-world-content" id="story-content">
          <div className="world-viewport" id="world-viewport" ref={viewport}>
            <canvas
              id="world-links"
              ref={links}
              {...canvasSize}
              aria-hidden="true"
            />
            <div id="world-objects">
              {devices.map((member, i) => {
                const selected = i === scene.selected;
                const focused = selected && !moving;
                const mode = selected
                  ? scene.mode
                  : i < scene.selected
                    ? "hello"
                    : "off";
                const interactive =
                  focused && (mode === "lock" || mode === "apps");
                const open = i === 0 && kind === "open";
                return (
                  <div
                    key={i}
                    data-node={i}
                    data-mode={mode}
                    className={`world-node${interactive ? " world-interactive" : ""}${open ? " world-app-opening" : ""}`}
                    aria-hidden={!focused}
                    inert={!focused}
                    style={nodeStyle(i, layout, view, scene)}
                  >
                    <StoryDevice
                      member={member}
                      mode={mode}
                      waking={i === wake}
                      focused={focused}
                      screen={screen}
                      icon={icon}
                      bounds={bounds}
                      advance={advance}
                      open={open ? t : undefined}
                      unlock={i === 0 && kind === "unlock" ? t : undefined}
                    />
                  </div>
                );
              })}
              <div
                className={`world-node world-ending${finale ? " world-interactive" : ""}`}
                data-node={6}
                aria-hidden={!finale}
                inert={!finale}
                style={nodeStyle(6, layout, view, scene)}
              >
                <div className="story-finale">
                  <img
                    src="/assets/hero-voxel.png"
                    alt="Minh họa pixel 3D các sinh viên trao đổi sách và kết nối"
                  />
                  <h1 className="story-finale-brand">
                    <Mark name="logo" />
                    BAV Connect
                  </h1>
                  <p>Một campus. Nhiều kết nối.</p>
                  <Link className="pixel-btn story-start" href="/">
                    Bắt đầu kết nối nào!
                  </Link>
                </div>
              </div>
            </div>
            <canvas
              id="world-signal"
              ref={signal}
              {...canvasSize}
              aria-hidden="true"
            />
            <div className="world-flash" aria-hidden="true" />
          </div>
          <p className="story-prompt" id="story-prompt">
            {prompt}
          </p>
        </div>
        <div className="story-controls">
          <div className="story-progress">
            <div className="story-progress-track">
              <span
                id="story-progress-fill"
                style={{ transform: `scaleX(${progress})` }}
              />
            </div>
            <span id="story-label" role="status">
              {label}
            </span>
          </div>
          <div className="story-navigation">
            <button
              type="button"
              id="story-prev"
              aria-label="Bước trước"
              disabled={moving || index === 0}
              onClick={() => advance(-1)}
            >
              ↑
            </button>
            <button
              type="button"
              id="story-next"
              aria-label="Bước tiếp theo"
              disabled={moving || index === finalStep}
              onClick={() => advance(1)}
            >
              ↓
            </button>
          </div>
        </div>
      </section>
      <div className="story-tail" aria-hidden="true" />
      <audio
        ref={audio.element}
        id="story-music"
        src="/assets/audio/lovely-garden-soft.mp3"
        preload="none"
        loop
        hidden
        aria-hidden="true"
      />
    </main>
  );
}
