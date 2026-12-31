import {
  clamp,
  mix,
  pathAt,
  project,
  type Layout,
  type Scene,
  type View,
} from "./story-world";

type Context = CanvasRenderingContext2D;

// Keep the line below the devices, and draw the packets above their screens.
export function drawWorld(
  background: Context,
  overlay: Context,
  layout: Layout,
  view: View,
  scene: Scene,
) {
  const { w, h, dpr } = view;
  for (const ctx of [background, overlay]) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
  }
  const { camera, signal } = scene;
  const parallax = 0.2 + 240 / (camera.z + 3200);
  const offset = (size: number, position: number) =>
    (((size / 2 - position * parallax) % 78) + 78) % 78;
  background.fillStyle = "rgba(146,169,220,.10)";
  for (let x = offset(w, camera.x); x < w; x += 78) {
    for (let y = offset(h, camera.y); y < h; y += 78)
      background.fillRect(x, y, 1.25, 1.25);
  }

  background.lineCap = "round";
  background.lineJoin = "round";
  for (let k = 0; k < layout.bends.length; k++) {
    const active = signal?.path === k;
    const start = project(layout.positions[k], camera, view);
    const end = project(layout.positions[k + 1], camera, view);
    if (
      !active &&
      (Math.max(start.y, end.y) < -110 || Math.min(start.y, end.y) > h + 110)
    )
      continue;
    const at = (t: number) => project(pathAt(layout, k, t), camera, view);
    function curve(from: number, to: number, samples: number) {
      background.beginPath();
      for (let j = 0; j <= samples; j++) {
        const p = at(mix(from, to, j / samples));
        if (j === 0) background.moveTo(p.x, p.y);
        else background.lineTo(p.x, p.y);
      }
      background.stroke();
      background.shadowBlur = 0;
    }

    background.setLineDash(active ? [] : [3, 9]);
    background.lineWidth = active ? 2.2 : 1.25;
    background.strokeStyle = active
      ? `rgba(142,181,255,${0.28 + 0.55 * signal.strength})`
      : k < scene.visited
        ? "rgba(122,150,210,.21)"
        : "rgba(108,127,175,.115)";
    background.shadowColor = "#80aaff";
    background.shadowBlur = active ? 15 * signal.strength : 0;
    curve(0, 1, w < 840 ? 32 : 48);
    if (!active || signal.strength <= 0.02) continue;

    const { head, direction, strength } = signal;
    background.lineWidth = 5;
    background.strokeStyle = `rgba(167,201,255,${0.76 * strength})`;
    background.shadowColor = "#8db6ff";
    background.shadowBlur = w < 650 ? 12 : 24;
    curve(clamp(head - direction * 0.22), head, 22);

    overlay.save();
    overlay.shadowColor = "#91bfff";
    overlay.shadowBlur = 10;
    for (let j = 0; j < 5; j++) {
      const p = at(clamp(head - direction * (0.045 + j * 0.055)));
      const size = clamp(4 - j * 0.45, 2, 4);
      overlay.globalAlpha = strength * (1 - j * 0.14);
      overlay.fillStyle = j % 2 ? "#b4f5db" : "#e4eeff";
      overlay.fillRect(p.x - size / 2, p.y - size / 2, size, size);
    }
    overlay.restore();
    const point = at(head);
    drawWifi(
      overlay,
      point.x,
      point.y - 13,
      clamp(point.scale, 0.8, 1.6),
      strength,
    );

    const anchor = head > 0.82 ? end : start;
    const pulse = 12 + ((head * 5) % 1) * 50;
    overlay.beginPath();
    overlay.arc(anchor.x, anchor.y, pulse, 0, Math.PI * 2);
    overlay.strokeStyle = `rgba(151,206,255,${0.35 * strength * (1 - pulse / 70)})`;
    overlay.lineWidth = 2;
    overlay.stroke();
  }
}

function drawWifi(
  ctx: Context,
  x: number,
  y: number,
  scale: number,
  opacity: number,
) {
  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 34);
  glow.addColorStop(0, "#a5c8ff66");
  glow.addColorStop(1, "#a5c8ff00");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#b4ceff";
  ctx.lineWidth = 2.8;
  ctx.lineCap = "round";
  ctx.shadowColor = "#86b3ff";
  ctx.shadowBlur = 12;
  for (const radius of [24, 16, 8]) {
    ctx.beginPath();
    ctx.arc(0, 10, radius, Math.PI * 1.23, Math.PI * 1.77);
    ctx.stroke();
  }
  ctx.fillStyle = "#dbedff";
  ctx.beginPath();
  ctx.arc(0, 10, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
