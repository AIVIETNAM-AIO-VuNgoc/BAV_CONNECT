/** Hash routes retained from the approved V35 demo. Not production RBAC or API DTOs. */
export type PrototypeRoute =
  | "home" | "marketplace" | "community" | "matches"
  | "messages" | "dashboard" | "favorites" | "offers"
  | "notifications" | "admin" | "about" | "terms"
  | "login" | "register" | `product/${number}`;
