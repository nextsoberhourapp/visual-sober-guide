import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import type { Query } from "@tanstack/react-query";

/**
 * Cached results survive a reload for an hour. Only safe, non-real-time
 * content is written to storage — never beta/subscription checks, guide or
 * companion conversations, or anything that must be current.
 */
const PERSISTED_KEYS = [
  "adventures",
  "blueprint-plan",
  "moment",
  "faith",
  "animals",
  "game-plan",
  "nearby",
  "confidence-challenge",
  "confidence-help",
  "confidence-nearby",
];


/** No-op storage so the same provider can render during SSR. */
const memoryStorage: Storage = {
  length: 0,
  clear: () => {},
  getItem: () => null,
  key: () => null,
  removeItem: () => {},
  setItem: () => {},
};

export const queryPersister = createSyncStoragePersister({
  storage: typeof window === "undefined" ? memoryStorage : window.localStorage,
  key: "nsh.query-cache",
  throttleTime: 1000,
});

export const persistMaxAge = 60 * 60 * 1000;

export function shouldPersistQuery(query: Query): boolean {
  if (query.state.status !== "success") return false;
  const head = query.queryKey[0];
  return typeof head === "string" && PERSISTED_KEYS.includes(head);
}
