import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type WheelEvent,
  type MouseEvent,
} from "react";
import {
  clamp,
  finalStep,
  resting,
  steps,
  type Direction,
  type Progress,
} from "./story-world";
import type { useStoryAudio } from "./use-story-audio";

export type AppBounds = { dx: number; dy: number; sx: number; sy: number };
const fallback: AppBounds = { dx: -70, dy: -135, sx: 0.21, sy: 0.12 };
type Inputs = Pick<ReturnType<typeof useStoryAudio>, "sound" | "resume">;

export function useStoryMotion({ sound, resume }: Inputs) {
  const [frame, setFrame] = useState<Progress>(() => resting(0));
  const [wake, setWake] = useState(-1);
  const [bounds, setBounds] = useState(fallback);
  const screen = useRef<HTMLDivElement>(null);
  const icon = useRef<HTMLImageElement>(null);
  const current = useRef(0);
  const animation = useRef<number | null>(null);
  const destination = useRef(0);

  const settle = useCallback((index: number) => {
    current.current = index;
    animation.current = null;
    setFrame(resting(index));
  }, []);

  const advance = useCallback(
    (direction: Direction) => {
      if (animation.current !== null) return;
      const target = clamp(current.current + direction, 0, finalStep);
      if (target === current.current) return;
      // An edge is always defined by its higher index. Rewind the same edge in reverse.
      const index = Math.max(target, current.current);
      const step = steps[index];
      if (!("kind" in step)) return;
      const { kind, duration } = step;
      destination.current = target;
      setWake(-1);
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        settle(target);
        if (direction > 0)
          sound(
            kind === "flight" ? "connect" : kind === "zoom" ? "power" : kind,
          );
        return;
      }
      if (kind === "open" && direction > 0 && screen.current && icon.current) {
        const outer = screen.current.getBoundingClientRect();
        const image = icon.current.getBoundingClientRect();
        if (outer.width && outer.height) {
          setBounds({
            dx:
              ((image.left + image.width / 2 - outer.left) / outer.width -
                0.5) *
              screen.current.clientWidth,
            dy:
              ((image.top + image.height / 2 - outer.top) / outer.height -
                0.5) *
              screen.current.clientHeight,
            sx: image.width / outer.width,
            sy: image.height / outer.height,
          });
        }
      }
      if (kind === "flight")
        sound("wifi", (duration * 0.22) / 1000, (duration * 0.57) / 1000);
      else if (direction > 0 && (kind === "open" || kind === "unlock"))
        sound(kind);
      const start = performance.now();
      let arrived = false;
      function tick(now: number) {
        const p = clamp((now - start) / duration);
        const t = direction > 0 ? p : 1 - p;
        if (
          direction > 0 &&
          !arrived &&
          ((kind === "power" && t >= 0.08) || (kind === "flight" && t >= 0.81))
        ) {
          arrived = true;
          if (step.mode !== "final") setWake(step.node);
          sound(kind === "power" ? "power" : "connect");
        }
        if (p >= 1) {
          settle(target);
          return;
        }
        setFrame({ index, direction, t, moving: true });
        animation.current = requestAnimationFrame(tick);
      }
      animation.current = requestAnimationFrame(tick);
    },
    [settle, sound],
  );

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => {
      if (animation.current !== null) {
        cancelAnimationFrame(animation.current);
        animation.current = null;
      }
    };
    const motionChange = () => {
      if (reduced.matches && animation.current !== null) {
        stop();
        setWake(-1);
        settle(destination.current);
      }
    };
    const keydown = (event: KeyboardEvent) => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.defaultPrevented
      )
        return;
      const element = event.target instanceof HTMLElement ? event.target : null;
      if (element?.matches("input,textarea,select")) return;
      if (
        event.isTrusted &&
        !element?.closest(".story-sound,.story-exit,.story-start")
      )
        resume();
      const next =
        event.key === "ArrowDown" ||
        event.key === "PageDown" ||
        (event.key === " " && !element?.matches("button"));
      const back = event.key === "ArrowUp" || event.key === "PageUp";
      if (next || back) {
        event.preventDefault();
        if (!event.repeat) advance(next ? 1 : -1);
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        if (animation.current === null) {
          setWake(-1);
          settle(event.key === "Home" ? 0 : finalStep);
        }
      }
    };
    window.addEventListener("keydown", keydown);
    reduced.addEventListener("change", motionChange);
    return () => {
      stop();
      window.removeEventListener("keydown", keydown);
      reduced.removeEventListener("change", motionChange);
    };
  }, [advance, resume, settle]);

  const wheel = useRef({ at: -Infinity, dir: 0, amount: 0 });
  const touch = useRef<{ x: number; y: number; id: number } | null>(null);
  const handledPointer = useRef(false);
  function onWheel(event: WheelEvent) {
    if (event.ctrlKey || !event.deltaY) return;
    if (event.isTrusted) resume();
    const now = performance.now();
    const delta =
      event.deltaY *
      (event.deltaMode === 1
        ? 18
        : event.deltaMode === 2
          ? window.innerHeight
          : 1);
    const dir = delta > 0 ? 1 : -1;
    const gesture = wheel.current;
    if (now - gesture.at > 155 || gesture.dir !== dir) gesture.amount = 0;
    gesture.at = now;
    gesture.dir = dir;
    if (animation.current !== null) gesture.amount = Infinity;
    if (gesture.amount === Infinity) return;
    gesture.amount += Math.abs(delta);
    if (gesture.amount >= 12) {
      gesture.amount = Infinity;
      advance(dir);
    }
  }
  function onPointerDown(event: PointerEvent) {
    handledPointer.current = false;
    if (
      event.isPrimary &&
      (event.pointerType === "touch" || event.pointerType === "pen")
    ) {
      touch.current = {
        x: event.clientX,
        y: event.clientY,
        id: event.pointerId,
      };
    }
  }
  function onPointerUp(event: PointerEvent) {
    if (
      event.isTrusted &&
      !(event.target as Element).closest(
        ".story-sound,.story-exit,.story-start",
      )
    )
      resume();
    const start = touch.current;
    if (!start || event.pointerId !== start.id) return;
    touch.current = null;
    const dy = start.y - event.clientY,
      dx = start.x - event.clientX;
    const swipe = Math.abs(dy) > 40 && Math.abs(dy) > Math.abs(dx) * 1.1;
    // Chromium can suppress a tap's compatibility click just after a swipe.
    // Consume a tap on the phone once, even when a click follows pointerup.
    const phoneTap =
      Math.hypot(dx, dy) < 12 &&
      (event.target as Element).closest("#story-unlock, #story-launch");
    if (!swipe && !phoneTap) return;
    event.preventDefault();
    handledPointer.current = true;
    advance(swipe && dy < 0 ? -1 : 1);
  }
  function onClickCapture(event: MouseEvent) {
    if (handledPointer.current && event.detail) {
      event.preventDefault();
      event.stopPropagation();
      handledPointer.current = false;
    }
  }
  return {
    frame,
    wake,
    bounds,
    screen,
    icon,
    advance,
    gestures: {
      onWheel,
      onPointerDown,
      onPointerUp,
      onClickCapture,
      onPointerCancel: () => {
        touch.current = null;
      },
    },
  };
}
