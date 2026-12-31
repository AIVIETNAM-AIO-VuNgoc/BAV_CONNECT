import type { CSSProperties } from "react";
import { aboutContent } from "./about-content";

export const { steps } = aboutContent;
export const finalStep = steps.length - 1;
export type Step = (typeof steps)[number];
export type Mode = Step["mode"];
export type Direction = -1 | 1;
export type View = { w: number; h: number; dpr: number };
type Point = { x: number; y: number; z: number };
export type Layout = { positions: Point[]; bends: number[][] };
export type Progress = {
  index: number;
  direction: Direction;
  t: number;
  moving: boolean;
};
export type Scene = {
  camera: Point;
  selected: number;
  visited: number;
  mode: Mode;
  tilt: number;
  signal?: {
    path: number;
    head: number;
    strength: number;
    direction: Direction;
  };
};

const focal = 1200;
const sizes = [
  [340, 580],
  [650, 405],
  [710, 415],
  [550, 420],
  [340, 580],
  [650, 405],
  [760, 610],
];
export const initialLayout: Layout = {
  positions: [
    { x: 0, y: 0, z: 0 },
    { x: 690, y: 1100, z: 95 },
    { x: -250, y: 2280, z: -80 },
    { x: 830, y: 3520, z: 120 },
    { x: 260, y: 4630, z: -45 },
    { x: -760, y: 5820, z: 75 },
    { x: 70, y: 7060, z: 0 },
  ],
  bends: [
    [-240, 235],
    [290, -380],
    [-310, 210],
    [250, -280],
    [200, -270],
    [-300, 260],
  ],
};

// One layout per visit. Resizing or travelling backwards never changes a route.
export function createLayout(): Layout {
  const side = Math.random() < 0.5 ? -1 : 1;
  return {
    positions: initialLayout.positions.map((point, i) => ({
      ...point,
      x: i === 0 ? 0 : point.x * side + (Math.random() - 0.5) * 170,
    })),
    bends: initialLayout.bends.map((pair) =>
      pair.map((offset) => offset * side + (Math.random() - 0.5) * 100),
    ),
  };
}

export const clamp = (x: number, min = 0, max = 1) =>
  Math.max(min, Math.min(max, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const ease = (t: number) =>
  t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
export const resting = (index: number): Progress => ({
  index,
  t: 1,
  direction: 1,
  moving: false,
});
const blend = (a: Point, b: Point, t: number): Point => ({
  x: mix(a.x, b.x, t),
  y: mix(a.y, b.y, t),
  z: mix(a.z, b.z, t),
});

function cameraFor({ node, mode }: Step, layout: Layout, view: View): Point {
  const [width, height] = sizes[node],
    point = layout.positions[node],
    narrow = view.w < 650;
  const detail = mode === "detail" || mode === "final";
  const phone = mode === "apps" || mode === "lock";
  const fw =
    mode === "final"
      ? 0.9
      : detail
        ? narrow
          ? 0.95
          : 0.84
        : phone
          ? narrow
            ? 0.87
            : 0.63
          : narrow
            ? 0.73
            : 0.59;
  const fh = mode === "final" ? 0.83 : detail ? 0.91 : phone ? 0.78 : 0.67;
  const scale = clamp(
    Math.min((view.w * fw) / width, (view.h * fh) / height),
    0.18,
    detail ? 1.45 : 1.1,
  );
  return { ...point, z: point.z + focal / scale };
}

// The camera, luminous trail and Wi-Fi glyph all sample the same 3D Bézier.
export function pathAt(layout: Layout, path: number, t: number): Point {
  const a = layout.positions[path],
    b = layout.positions[path + 1];
  const [dx1, dx2] = layout.bends[path],
    dy = b.y - a.y;
  const u = 1 - t;
  const cubic = (start: number, c1: number, c2: number, end: number) =>
    u ** 3 * start + 3 * u * u * t * c1 + 3 * u * t * t * c2 + t ** 3 * end;
  return {
    x: cubic(a.x, a.x + dx1, b.x + dx2, b.x),
    y: cubic(a.y, a.y + 0.31 * dy, b.y - 0.27 * dy, b.y),
    z: cubic(a.z, mix(a.z, b.z, 0.28) + 110, mix(a.z, b.z, 0.73) - 70, b.z),
  };
}

export function sceneAt(frame: Progress, layout: Layout, view: View): Scene {
  const { index, direction, t } = frame;
  const step = steps[index],
    previous = steps[index - 1] ?? step;
  const node = step.node;
  const scene: Scene = {
    camera: cameraFor(step, layout, view),
    selected: node,
    visited: node,
    mode: step.mode,
    tilt: 0,
  };
  if (!frame.moving || !("kind" in step)) return scene;
  const start = cameraFor(previous, layout, view);
  if (step.kind !== "flight") {
    scene.camera = blend(start, scene.camera, ease(t));
    const switchAt = { power: 0.08, unlock: 0.36, open: 1, zoom: 0.4 }[
      step.kind
    ];
    if (t < switchAt || step.kind === "open") scene.mode = previous.mode;
    return scene;
  }

  // Pull back, follow the curved route, then move in as the destination wakes.
  const path = previous.node;
  const distance = focal / clamp(Math.min(view.w, view.h) / 1120, 0.24, 0.79);
  const wide = (p: Point): Point => ({ ...p, z: p.z + distance });
  if (t < 0.22) {
    const q = smooth(t / 0.22);
    scene.camera = blend(start, wide(layout.positions[path]), q);
    scene.tilt = 0.7 * q;
    scene.selected = scene.visited = path;
    scene.mode = previous.mode;
    scene.signal = {
      path,
      head: 0.03 * q,
      strength: smooth(clamp(t / 0.13)),
      direction,
    };
  } else if (t < 0.81) {
    const q = smooth((t - 0.22) / 0.59);
    const wave = Math.sin(Math.PI * q);
    scene.camera = wide(pathAt(layout, path, q));
    scene.tilt = 0.7 + 0.3 * wave;
    scene.visited = q < 0.5 ? path : node;
    scene.mode = step.mode === "final" ? "final" : "off";
    scene.signal = {
      path,
      head: clamp(q + 0.095 * wave),
      strength: 1,
      direction,
    };
  } else {
    const q = smooth((t - 0.81) / 0.19);
    scene.camera = blend(wide(layout.positions[node]), scene.camera, q);
    scene.tilt = 0.7 * (1 - q);
    scene.signal = { path, head: 1, strength: 1 - q, direction };
  }
  return scene;
}

export function project(point: Point, camera: Point, view: View) {
  const scale = focal / Math.max(300, camera.z - point.z);
  return {
    x: view.w / 2 + (point.x - camera.x) * scale,
    y: view.h / 2 + (point.y - camera.y) * scale,
    scale,
  };
}
export function nodeStyle(
  index: number,
  layout: Layout,
  view: View,
  scene: Scene,
): CSSProperties {
  const point = layout.positions[index];
  const { x, y, scale } = project(point, scene.camera, view);
  const [w, h] = sizes[index];
  const marginX = (w * scale) / 2 + 90,
    marginY = (h * scale) / 2 + 90;
  if (
    !view.w ||
    x <= -marginX ||
    x >= view.w + marginX ||
    y <= -marginY ||
    y >= view.h + marginY
  )
    return { visibility: "hidden" };
  const dx = clamp((x - view.w / 2) / view.w, -1, 1);
  const dy = clamp((y - view.h / 2) / view.h, -1, 1);
  return {
    visibility: "visible",
    zIndex: Math.round(500 + point.z),
    transform: `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) translate(-50%,-50%) scale(${scale.toFixed(4)}) perspective(1200px) rotateY(${(-10 * scene.tilt * dx).toFixed(2)}deg) rotateX(${(6 * scene.tilt * dy).toFixed(2)}deg)`,
  };
}
