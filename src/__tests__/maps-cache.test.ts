import { describe, expect, it, vi } from "vitest";
import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { shouldPersistQuery } from "@/lib/query-persist";
import { MAPS_QUERY_KEYS, mapsQueryOptions } from "@/lib/maps-query";

const q = (key: string, status: "success" | "pending" = "success") =>
  ({ queryKey: [key], state: { status } }) as never;

describe("Maps results are never persisted or reused", () => {
  it("never persists Maps keys", () => {
    for (const k of ["nearby", "confidence-nearby", "place-details"]) {
      expect(shouldPersistQuery(q(k))).toBe(false);
    }
    expect(MAPS_QUERY_KEYS).toEqual(["nearby", "confidence-nearby", "place-details"]);
  });

  it("still persists every other existing key", () => {
    for (const k of [
      "adventures",
      "blueprint-plan",
      "moment",
      "faith",
      "animals",
      "game-plan",
      "confidence-challenge",
      "confidence-help",
    ]) {
      expect(shouldPersistQuery(q(k))).toBe(true);
    }
    expect(shouldPersistQuery(q("moment", "pending"))).toBe(false);
  });

  it("uses no stale/garbage-collection window", () => {
    expect(mapsQueryOptions.staleTime).toBe(0);
    expect(mapsQueryOptions.gcTime).toBe(0);
    expect(mapsQueryOptions.refetchOnMount).toBe("always");
  });

  it("drops Maps data when the screen stops using it and refetches next time", async () => {
    const client = new QueryClient();
    const fn = vi.fn(async () => ({ places: ["p"] }));
    const watch = () =>
      new QueryObserver(client, { ...mapsQueryOptions, queryKey: ["nearby", "x"], queryFn: fn });

    const unsub = watch().subscribe(() => {});
    await vi.waitFor(() => expect(fn).toHaveBeenCalledTimes(1));
    unsub();
    await new Promise((r) => setTimeout(r, 5));
    expect(client.getQueryCache().find({ queryKey: ["nearby", "x"] })).toBeUndefined();

    const unsub2 = watch().subscribe(() => {});
    await vi.waitFor(() => expect(fn).toHaveBeenCalledTimes(2));
    unsub2();
  });

  it("non-Maps queries keep their timing", async () => {
    const client = new QueryClient({ defaultOptions: { queries: { gcTime: 60 * 60 * 1000 } } });
    const unsub = new QueryObserver(client, {
      queryKey: ["moment"],
      queryFn: async () => 1,
    }).subscribe(() => {});
    await vi.waitFor(() =>
      expect(client.getQueryData(["moment"])).toBe(1),
    );
    unsub();
    await new Promise((r) => setTimeout(r, 5));
    expect(client.getQueryData(["moment"])).toBe(1);
  });
});
