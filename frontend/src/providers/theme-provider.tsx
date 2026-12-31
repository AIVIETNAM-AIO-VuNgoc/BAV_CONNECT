"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  type ReactNode,
} from "react";
import type { CampusTheme } from "@/types/api";

const ThemeContext = createContext<{
  preference: CampusTheme;
  light: boolean;
  setTheme: (value: CampusTheme) => void;
}>({ preference: "SYSTEM", light: false, setTheme: () => {} });
export const themeStorageKey = "bav-ui-theme";

function preferenceOf(value: string | null): CampusTheme {
  return value === "LIGHT" || value === "DARK" ? value : "SYSTEM";
}

function resolvesLight(value: CampusTheme) {
  return (
    value === "LIGHT" ||
    (value === "SYSTEM" && !matchMedia("(prefers-color-scheme: dark)").matches)
  );
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreference] = useState<CampusTheme>("SYSTEM");
  const [light, setLight] = useState(false);
  const animation = useRef<(() => void) | null>(null);
  const current = useRef<CampusTheme>("SYSTEM");

  function apply(value: CampusTheme) {
    const isLight = resolvesLight(value);
    current.current = value;
    // The new snapshot must see the body class before the transition callback returns.
    document.body.classList.toggle("light", isLight);
    setLight(isLight);
    setPreference(value);
  }

  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const syncSystem = () => {
      if (current.current === "SYSTEM") apply("SYSTEM");
    };
    const syncStorage = (event: StorageEvent) => {
      if (event.key === themeStorageKey || event.key === null) {
        animation.current?.();
        apply(preferenceOf(event.newValue));
      }
    };
    try {
      apply(preferenceOf(localStorage.getItem(themeStorageKey)));
    } catch {
      apply("SYSTEM");
    }
    media.addEventListener("change", syncSystem);
    window.addEventListener("storage", syncStorage);
    return () => {
      animation.current?.();
      media.removeEventListener("change", syncSystem);
      window.removeEventListener("storage", syncStorage);
    };
  }, []);

  function setTheme(value: CampusTheme) {
    if (animation.current) return;
    const update = () => {
      apply(value);
      try {
        localStorage.setItem(themeStorageKey, value);
      } catch {
        // The current tab still works with storage disabled.
      }
    };
    const nextLight = resolvesLight(value);
    if (
      nextLight === light ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      update();
      return;
    }
    const root = document.documentElement;
    const supportsTransition =
      typeof document.startViewTransition === "function";
    const className = supportsTransition
      ? "campus-theme-transition"
      : "campus-theme-fallback";
    let timeout: number | undefined;
    const finish = () => {
      if (animation.current !== finish) return;
      window.clearTimeout(timeout);
      root.classList.remove(className);
      animation.current = null;
    };
    animation.current = finish;
    root.classList.add(className);
    if (!supportsTransition) {
      update();
      timeout = window.setTimeout(finish, 1000);
      return;
    }
    try {
      const transition = document.startViewTransition(() => {
        if (animation.current === finish) update();
      });
      // A skipped snapshot can reject ready even when the theme update succeeds.
      void transition.ready.catch(() => {});
      transition.finished.then(finish, finish);
    } catch {
      finish();
      update();
    }
  }

  return (
    <ThemeContext.Provider value={{ preference, light, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function ThemeButton({ className = "iconbtn" }: { className?: string }) {
  const { light, setTheme } = useContext(ThemeContext);
  const label = light ? "Chuyển sang chế độ tối" : "Chuyển sang chế độ sáng";
  return (
    <button
      type="button"
      className={`${className} theme-toggle`}
      onClick={() => setTheme(light ? "DARK" : "LIGHT")}
      aria-label={label}
      title={label}
    >
      <span className="theme-glyph" aria-hidden="true">
        <img className="theme-moon" src="/assets/moon.png" alt="" />
        <span className="theme-sun" />
      </span>
    </button>
  );
}

export function ThemeSelect() {
  const { preference, setTheme } = useContext(ThemeContext);
  return (
    <label>
      Giao diện
      <select
        value={preference}
        onChange={(event) => setTheme(event.target.value as CampusTheme)}
      >
        <option value="SYSTEM">Theo thiết bị</option>
        <option value="LIGHT">Sáng</option>
        <option value="DARK">Tối</option>
      </select>
    </label>
  );
}
