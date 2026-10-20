/**
 * Query results are kept in memory only. Nothing is written to phone storage:
 * every query that used to be saved was AI content (ideas, Moment, Faith,
 * Animals, Blueprint, Game plan, Confidence) whose keys carried recovery choices.
 *
 * Older versions saved them under this key; it is removed on every app open.
 */
export const LEGACY_QUERY_CACHE_KEY = "nsh.query-cache";

export function purgeStoredQueryCache(): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(LEGACY_QUERY_CACHE_KEY);
  } catch {
    /* storage blocked: nothing to remove */
  }
}
