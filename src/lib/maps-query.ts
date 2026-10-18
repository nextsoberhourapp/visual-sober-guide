import type { QueryClient } from "@tanstack/react-query";

/**
 * Google Places content is never cached or reused: queries hold data only while
 * the active screen uses it, then drop it. These keys are also never written to
 * phone storage (see query-persist.ts).
 */
export const MAPS_QUERY_KEYS = ["nearby", "confidence-nearby", "place-details"] as const;

export const mapsQueryOptions = {
  staleTime: 0,
  gcTime: 0,
  refetchOnMount: "always",
  retry: false,
} as const;

/** Removes Maps queries restored from older stored results; other queries stay. */
export function dropRestoredMapsQueries(client: QueryClient): void {
  for (const k of MAPS_QUERY_KEYS) client.removeQueries({ queryKey: [k] });
}
