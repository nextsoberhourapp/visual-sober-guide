/* eslint-disable-next-line @typescript-eslint/ban-ts-comment -- the server split module has no types */
// @ts-nocheck -- imports the server-side split module (`?tss-serverfn-split`), which has no types.
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The paid-call limiter has its own tests (rate-limit.test.ts); here it always allows.
vi.mock("@/lib/rate-limit.server", async (orig) => ({
  ...(await orig<typeof import("@/lib/rate-limit.server")>()),
  checkRateLimit: async () => ({ ok: true }),
  checkRateLimitFor: async () => ({ ok: true }),
}));
import { runWithStartContext } from "@tanstack/start-storage-context";
import {
  NearbyInput,
  SEARCH_FIELD_MASK,
  SEARCH_FIELD_MASK_NO_PHOTOS,
} from "@/lib/nearby.functions";
import * as venueSafety from "@/lib/venue-safety";

function call(fn, data) {
  return runWithStartContext(
    {
      getRouter: () => ({}),
      request: new Request("http://localhost/_serverFn"),
      startOptions: {},
      contextAfterGlobalMiddlewares: {},
      executedRequestMiddlewares: new Set(),
      handlerType: "serverFn",
    },
    () => fn({ data, method: "POST", context: {} }),
  ).then((out) => {
    if (out?.error) throw out.error;
    return out?.result ?? out;
  });
}

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

const cand = (i: number, extra: Record<string, unknown> = {}) => ({
  id: `p${i}`,
  displayName: { text: `Place ${i}` },
  primaryType: "cafe",
  types: ["cafe"],
  photos: [{ name: `places/p${i}/photos/x` }],
  ...extra,
});
const blocked = (i: number) =>
  i === 1
    ? cand(1, { types: ["bar"] })
    : i === 2
      ? cand(2, { displayName: { text: "Old Tavern" } })
      : cand(4, { types: ["liquor_store"] });

let candidates: unknown[] = [];
let mediaFail: (url: string) => "ok" | "bad" | "throw" = () => "ok";
const calls: { url: string; init?: RequestInit }[] = [];

beforeEach(() => {
  calls.length = 0;
  mediaFail = () => "ok";
  candidates = Array.from({ length: 12 }, (_, k) => {
    const i = k + 1;
    return [1, 2, 4].includes(i) ? blocked(i) : cand(i);
  });
  process.env["LOVABLE_API_KEY"] = "k";
  process.env["GOOGLE_MAPS_API_KEY"] = "m";
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      calls.push({ url, init });
      if (url.includes("/media?")) {
        const r = mediaFail(url);
        if (r === "throw") throw new Error("net");
        if (r === "bad") return json({}, 500);
        return json({ photoUri: `https://lh3/${url.split("/")[5]}.jpg` });
      }
      return json({ places: candidates });
    }),
  );
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete process.env["GOOGLE_MAPS_API_KEY"];
});

const mod = () => import("../lib/nearby.functions.ts?tss-serverfn-split");
const search = async (input: Record<string, unknown>) =>
  call(
    (await mod()).findNearby_createServerFn_handler,
    NearbyInput.parse({ lat: 1, lng: 2, query: "dog park", ...input }),
  );
const searchCall = () => calls.find((c) => c.url.includes("places:searchText"))!;
const mediaCount = () => calls.filter((c) => c.url.includes("/media?")).length;

describe("Maps speed pass 1", () => {
  it("classifies once per candidate and reuses the notice verdict without additional requests", async () => {
    candidates = [cand(1, { primaryType: "restaurant", types: ["restaurant", "bar"] }), cand(2), blocked(4)];
    const classify = vi.spyOn(venueSafety, "classifyVenue");
    const r = await search({ includePhotos: false });
    expect(classify).toHaveBeenCalledTimes(3);
    expect(r.places.map((p) => [p.id, p.alcoholNotice])).toEqual([["p1", true], ["p2", false]]);
    expect(calls).toHaveLength(1);
    expect(mediaCount()).toBe(0);
  });
  it("removes blocked places, then applies resultLimit in Google order", async () => {
    const r = await search({ resultLimit: 3 });
    expect(r.status).toBe("ok");
    expect(r.places.map((p) => p.id)).toEqual(["p3", "p5", "p6"]);
  });

  it("fills a limit of 9 from survivors, in order", async () => {
    const r = await search({ resultLimit: 9 });
    expect(r.places.map((p) => p.id)).toEqual(["p3", "p5", "p6", "p7", "p8", "p9", "p10", "p11", "p12"]);
  });

  it("returns all survivors when fewer than the limit remain", async () => {
    candidates = candidates.slice(0, 6);
    const r = await search({ resultLimit: 9 });
    expect(r.places.map((p) => p.id)).toEqual(["p3", "p5", "p6"]);
  });

  it("sends only approved fields, with maxResultCount 12", async () => {
    await call((await mod()).findNearby_createServerFn_handler, {
      ...NearbyInput.parse({ lat: 1, lng: 2, query: "dog park", resultLimit: 3, foo: "x" }),
      foo: "x",
    });
    const body = JSON.parse(String(searchCall().init!.body));
    expect(body).toEqual({
      textQuery: "dog park",
      openNow: true,
      maxResultCount: 12,
      locationBias: { circle: { center: { latitude: 1, longitude: 2 }, radius: 16000 } },
    });
  });

  it("includePhotos true: full mask and one media call per returned place", async () => {
    const r = await search({ resultLimit: 3, includePhotos: true });
    expect(searchCall().init!.headers["X-Goog-FieldMask"]).toBe(SEARCH_FIELD_MASK);
    expect(mediaCount()).toBe(3);
    expect(r.places.every((p) => p.photo)).toBe(true);
  });

  it("includePhotos false: photo-free mask and zero media calls", async () => {
    const r = await search({ resultLimit: 2, includePhotos: false });
    const mask = searchCall().init!.headers["X-Goog-FieldMask"];
    expect(mask).toBe(SEARCH_FIELD_MASK_NO_PHOTOS);
    expect(mask).not.toContain("photos");
    expect(SEARCH_FIELD_MASK_NO_PHOTOS.split(",")).toEqual(
      SEARCH_FIELD_MASK.split(",").filter(
        (f) =>
          !["places.photos.name", "places.photos.authorAttributions", "places.photos.googleMapsUri"].includes(f),
      ),
    );
    expect(mediaCount()).toBe(0);
    expect(r.places.map((p) => p.id)).toEqual(["p3", "p5"]);
    expect(r.places.every((p) => p.photo === null && p.photoMeta === null)).toBe(true);
  });

  for (const mode of ["bad", "throw"] as const) {
    it(`a failed photo lookup (${mode}) keeps the place and the search`, async () => {
      mediaFail = (url) => (url.includes("/p5/") ? mode : "ok");
      const r = await search({ resultLimit: 3 });
      expect(r.status).toBe("ok");
      expect(r.places.map((p) => p.id)).toEqual(["p3", "p5", "p6"]);
      const p5 = r.places[1];
      expect(p5.photo).toBeNull();
      expect(p5.photoMeta).toBeNull();
      expect(r.places[0].photo).toBeTruthy();
      expect(r.places[2].photo).toBeTruthy();
    });
  }

  it("defaults: 9 results with photos", async () => {
    expect(NearbyInput.parse({ lat: 1, lng: 2, query: "dog park" })).toMatchObject({
      resultLimit: 9,
      includePhotos: true,
    });
    const r = await search({});
    expect(r.places).toHaveLength(9);
    expect(mediaCount()).toBe(9);
  });

  it("rejects bad resultLimit values", () => {
    for (const v of [0, 10, 2.5]) {
      expect(() => NearbyInput.parse({ lat: 1, lng: 2, query: "dog park", resultLimit: v })).toThrow();
    }
  });

  it("each screen asks with its own limit and photo option", () => {
    const expectArgs: [string, number, boolean][] = [
      ["animals", 3, true],
      ["confidence", 3, true],
      ["blueprint", 2, false],
      ["nearby", 9, true],
    ];
    for (const [f, lim, ph] of expectArgs) {
      const src = readFileSync(`src/routes/${f}.tsx`, "utf8");
      expect(src).toContain(`resultLimit: ${lim}, includePhotos: ${ph}`);
      expect(src).toMatch(new RegExp(`(query|NEARBY_QUERY),\\s*${lim},\\s*${ph},\\s*\\]`));
    }
  });

  describe("maxDistanceMiles", () => {
    // lat 1, lng 2 origin; 0.01 deg lat ~ 0.69 mi, 2 deg ~ 138 mi.
    const near = (i: number) => cand(i, { location: { latitude: 1.01, longitude: 2 } });
    const far = (i: number) => cand(i, { location: { latitude: 3, longitude: 2 } });

    it("drops far places before resultLimit and fetches zero photos for them", async () => {
      candidates = [far(1), near(2), far(3), near(4)];
      const r = await search({ resultLimit: 9, maxDistanceMiles: 3 });
      expect(r.places.map((p) => p.id)).toEqual(["p2", "p4"]);
      expect(mediaCount()).toBe(2);
      expect(calls.some((c) => c.url.includes("/p1/") || c.url.includes("/p3/"))).toBe(false);
    });

    it("candidates 10-12 survive when 1-9 are blocked or far", async () => {
      candidates = Array.from({ length: 12 }, (_, k) => {
        const i = k + 1;
        if (i >= 10) return near(i);
        return i % 2 ? far(i) : cand(i, { types: ["bar"], location: { latitude: 1, longitude: 2 } });
      });
      const r = await search({ resultLimit: 9, maxDistanceMiles: 3 });
      expect(r.places.map((p) => p.id)).toEqual(["p10", "p11", "p12"]);
      expect(mediaCount()).toBe(3);
    });

    it("no-location places drop when the limit is on, stay when off", async () => {
      candidates = [cand(1), near(2)];
      expect((await search({ maxDistanceMiles: 3 })).places.map((p) => p.id)).toEqual(["p2"]);
      expect((await search({})).places.map((p) => p.id)).toEqual(["p1", "p2"]);
    });

    it("rejects out-of-range limits and keeps it out of the Google body", async () => {
      for (const v of [0, 0.4, 51]) {
        expect(() => NearbyInput.parse({ lat: 1, lng: 2, query: "x y", maxDistanceMiles: v })).toThrow();
      }
      await search({ maxDistanceMiles: 3 });
      expect(String(searchCall().init!.body)).not.toContain("maxDistance");
    });
  });
});
