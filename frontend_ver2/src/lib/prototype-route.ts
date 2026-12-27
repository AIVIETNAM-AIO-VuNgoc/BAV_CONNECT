import type { PrototypeRoute } from "@/types/prototype";

/** Transitional link helper; native Next routes will replace these hashes module by module. */
export function prototypeHref(route: PrototypeRoute): string {
  return "/#" + route;
}
