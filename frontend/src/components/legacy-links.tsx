"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const oldRoutes: Record<string, string> = {
  home: "/",
  marketplace: "/marketplace",
  exchange: "/marketplace?type=EXCHANGE",
  community: "/groups",
  matches: "/matching",
  messages: "/messages",
  dashboard: "/profile",
  favorites: "/favorites",
  offers: "/trades",
  notifications: "/notifications",
  about: "/about",
  terms: "/terms",
  login: "/login",
  register: "/register",
  "verify-email": "/verify-email",
  "forgot-password": "/forgot-password",
  "reset-password": "/reset-password",
  "google-demo": "/google",
  "demo-access": "/demo-access",
  offline: "/offline",
  admin: "/admin",
  "admin/overview": "/admin",
};
const adminPages = new Set([
  "users",
  "listings",
  "community",
  "social",
  "comments",
  "transactions",
  "reports",
  "categories",
  "audit",
  "settings",
]);

export function LegacyLinks() {
  const router = useRouter();
  useEffect(() => {
    const redirect = () => {
      const hash = window.location.hash.slice(1);
      if (!hash) return;
      const [kind, ...parts] = hash.split("/");
      const parameter = parts.join("/");
      let target = oldRoutes[hash];
      if (kind === "product" && parameter)
        target = "/marketplace/" + encodeURIComponent(parameter);
      if (kind === "post" && parameter)
        target = "/posts/" + encodeURIComponent(parameter);
      if (kind === "profile" && parameter)
        target = "/profiles/" + encodeURIComponent(parameter);
      if (kind === "admin" && adminPages.has(parameter))
        target = "/admin/" + parameter;
      router.replace(target || "/not-found");
    };
    redirect();
    window.addEventListener("hashchange", redirect);
    return () => window.removeEventListener("hashchange", redirect);
  }, [router]);
  return null;
}
