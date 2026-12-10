// Free links into a Plus screen carry { nshFreePass: "<target path>" } in router
// history state. The pass opens only that one screen; Back/Refresh keep it.
export const FREE_PASS_KEY = "nshFreePass";

export function freePassState(path: string): Record<string, string> {
  return { [FREE_PASS_KEY]: path };
}

const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, "") : p);

export function hasFreePass(currentPath: string, state: unknown): boolean {
  if (!state || typeof state !== "object") return false;
  const target = (state as Record<string, unknown>)[FREE_PASS_KEY];
  return typeof target === "string" && norm(target) === norm(currentPath);
}
