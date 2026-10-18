import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { fakeStorage } from "./helpers/storage";

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

const entry = (key: string, data: unknown) => ({
  queryKey: [key, "x"],
  queryHash: JSON.stringify([key, "x"]),
  state: {
    data,
    dataUpdateCount: 1,
    dataUpdatedAt: Date.now(),
    error: null,
    errorUpdateCount: 0,
    errorUpdatedAt: 0,
    fetchFailureCount: 0,
    fetchFailureReason: null,
    fetchMeta: null,
    isInvalidated: false,
    status: "success",
    fetchStatus: "idle",
  },
});

describe("old stored Maps results are dropped after restore", () => {
  it("removes Maps queries and keeps non-Maps ones", async () => {
    fakeStorage({
      "nsh.query-cache": JSON.stringify({
        buster: "",
        timestamp: Date.now(),
        clientState: {
          mutations: [],
          queries: [
            entry("nearby", { places: [{ name: "Old Cafe" }] }),
            entry("confidence-nearby", { places: [] }),
            entry("place-details", { place: { name: "Old" } }),
            entry("moment", { m: 1 }),
            entry("adventures", { a: 1 }),
          ],
        },
      }),
    });
    const { persistQueryClientRestore } = await import("@tanstack/react-query-persist-client");
    const { createSyncStoragePersister } = await import("@tanstack/query-sync-storage-persister");
    const { persistMaxAge } = await import("@/lib/query-persist");
    const { dropRestoredMapsQueries } = await import("@/lib/maps-query");
    const persister = createSyncStoragePersister({
      storage: (globalThis as unknown as { window: { localStorage: Storage } }).window.localStorage,
      key: "nsh.query-cache",
    });
    const client = new QueryClient();
    await persistQueryClientRestore({ queryClient: client, persister, maxAge: persistMaxAge });
    expect(client.getQueryData(["nearby", "x"])).toBeDefined();

    dropRestoredMapsQueries(client);

    for (const k of ["nearby", "confidence-nearby", "place-details"]) {
      expect(client.getQueryCache().find({ queryKey: [k, "x"] })).toBeUndefined();
    }
    expect(client.getQueryData(["moment", "x"])).toEqual({ m: 1 });
    expect(client.getQueryData(["adventures", "x"])).toEqual({ a: 1 });
  });

  it("the app runs the cleanup when stored results finish restoring", () => {
    const src = readFileSync("src/routes/__root.tsx", "utf8");
    expect(src).toMatch(/onSuccess=\{\(\) => dropRestoredMapsQueries\(queryClient\)\}/);
  });
});
