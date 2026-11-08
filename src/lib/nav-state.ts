/**
 * Sensitive navigation values travel in router history state, never in the web
 * address. Web addresses (including query strings) are recorded by hosting logs
 * and visitor analytics; history state stays in the browser.
 */

/** Pick categories that are never accepted from, or written into, a web address. */
export const URL_EXCLUDED_PICK_CATEGORIES: readonly string[] = ["faith"];

/** History state for the Meetings view (Support and Nearby). */
export function meetingsState(): never {
  return { nshView: "meetings" } as never;
}

/** True when router history state asks for the Meetings view. */
export function isMeetingsState(state: unknown): boolean {
  return (
    !!state &&
    typeof state === "object" &&
    (state as Record<string, unknown>)["nshView"] === "meetings"
  );
}
