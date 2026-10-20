/**
 * Google Places content is never cached or reused: queries hold data only while
 * the active screen uses it, then drop it. These keys are also never written to
 * phone storage (no query is persisted; see query-persist.ts).
 */
export const MAPS_QUERY_KEYS = ["nearby", "confidence-nearby", "place-details"] as const;

export const mapsQueryOptions = {
  staleTime: 0,
  gcTime: 0,
  refetchOnMount: "always",
  retry: false,
} as const;
