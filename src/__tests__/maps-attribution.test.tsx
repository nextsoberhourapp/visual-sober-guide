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
import { renderToStaticMarkup } from "react-dom/server";
import { runWithStartContext } from "@tanstack/start-storage-context";
import {
  GoogleAttribution,
  PhotoAttribution,
  PlaceAttributions,
} from "@/components/GoogleAttribution";
import { DETAILS_FIELD_MASK, SEARCH_FIELD_MASK } from "@/lib/nearby.functions";
import { fakeStorage } from "./helpers/storage";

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

const PHOTO_NAME = "places/ChIJ_A/photos/SENTINEL_PHOTO_RESOURCE";
const urls: string[] = [];
let placeResponse: Record<string, unknown> = {};
let detailsStatus = 200;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });

beforeEach(() => {
  urls.length = 0;
  detailsStatus = 200;
  process.env["LOVABLE_API_KEY"] = "k";
  process.env["GOOGLE_MAPS_API_KEY"] = "m";
  placeResponse = {
    id: "ChIJ_A",
    displayName: { text: "Blue Bottle" },
    primaryType: "cafe",
    formattedAddress: "1 Main",
    attributions: [
      { provider: "OpenData Co", providerUri: "https://open.example" },
      { provider: "NoLink Inc" },
    ],
    photos: [
      {
        name: PHOTO_NAME,
        authorAttributions: [
          { displayName: "Ana", uri: "https://maps/ana", photoUri: "https://img/ana" },
        ],
        googleMapsUri: "https://maps/photo/1",
      },
    ],
  };
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      urls.push(url);
      if (url.includes("/media?")) return json({ photoUri: "https://lh3/photo.jpg" });
      if (url.includes("places:searchText")) return json({ places: [placeResponse] });
      return json(detailsStatus === 200 ? placeResponse : { error: {} }, detailsStatus);
    }),
  );
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  delete process.env["GOOGLE_MAPS_API_KEY"];
});

const mod = () => import("../lib/nearby.functions.ts?tss-serverfn-split");
const search = async () =>
  call((await mod()).findNearby_createServerFn_handler, { lat: 1, lng: 2, query: "coffee shop" });
const details = async (id: unknown) =>
  call((await mod()).getPlaceDetails_createServerFn_handler, { id });

describe("field masks", () => {
  it("Text Search requests attributions and photo name/authors/source link", () => {
    for (const f of [
      "places.attributions",
      "places.photos.name",
      "places.photos.authorAttributions",
      "places.photos.googleMapsUri",
    ]) {
      expect(SEARCH_FIELD_MASK.split(",")).toContain(f);
    }
  });
  it("Place Details requests the same, unprefixed", () => {
    for (const f of [
      "attributions",
      "photos.name",
      "photos.authorAttributions",
      "photos.googleMapsUri",
    ]) {
      expect(DETAILS_FIELD_MASK.split(",")).toContain(f);
    }
  });
});

describe("place and photo attributions", () => {
  it("returns provider/providerUri and photo credits + source link", async () => {
    const r = await search();
    const p = r.places[0];
    expect(p.attributions).toEqual([
      { provider: "OpenData Co", providerUri: "https://open.example" },
      { provider: "NoLink Inc", providerUri: null },
    ]);
    expect(JSON.stringify(r)).not.toContain("providerName");
    expect(p.photo).toBe("https://lh3/photo.jpg");
    expect(p.photoMeta).toEqual({
      authorAttributions: [
        { displayName: "Ana", uri: "https://maps/ana", photoUri: "https://img/ana" },
      ],
      googleMapsUri: "https://maps/photo/1",
    });
  });

  it("works without third-party attributions or photo authors", async () => {
    delete placeResponse.attributions;
    placeResponse.photos[0].authorAttributions = [];
    const p = (await search()).places[0];
    expect(p.attributions).toEqual([]);
    expect(p.photoMeta.authorAttributions).toEqual([]);
    expect(renderToStaticMarkup(<PlaceAttributions items={[]} />)).toBe("");
    const html = renderToStaticMarkup(<PhotoAttribution meta={p.photoMeta} />);
    expect(html).toContain("View on Google Maps");
  });

  it("renders provider (linked when given), author credit and Google Maps attribution", () => {
    const html = renderToStaticMarkup(
      <>
        <PlaceAttributions
          items={[
            { provider: "OpenData Co", providerUri: "https://open.example" },
            { provider: "NoLink Inc", providerUri: null },
          ]}
        />
        <PhotoAttribution
          meta={{
            authorAttributions: [
              { displayName: "Ana", uri: "https://maps/ana", photoUri: "https://img/ana" },
            ],
            googleMapsUri: "https://maps/photo/1",
          }}
        />
        <GoogleAttribution />
      </>,
    );
    expect(html).toContain("Data: ");
    expect(html).toContain('href="https://open.example"');
    expect(html).toContain("NoLink Inc");
    expect(html).toContain('href="https://maps/ana"');
    expect(html).toContain('src="https://img/ana"');
    expect(html).toContain('href="https://maps/photo/1"');
    expect(html).toContain("Google Maps");
  });

  it("every Places surface shows GoogleAttribution", () => {
    for (const f of ["nearby", "animals", "confidence", "blueprint"]) {
      expect(readFileSync(`src/routes/${f}.tsx`, "utf8")).toContain("<GoogleAttribution />");
    }
    const nearby = readFileSync("src/routes/nearby.tsx", "utf8");
    expect(nearby.match(/<GoogleAttribution \/>/g)?.length).toBeGreaterThanOrEqual(2);
  });
});

describe("photo resource name is server-only", () => {
  it("is used for the media request but never returned or logged", async () => {
    const r = await search();
    const d = await details("ChIJ_A");
    expect(urls.some((u) => u.includes(PHOTO_NAME) && u.includes("/media?"))).toBe(true);
    expect(JSON.stringify(r)).not.toContain("SENTINEL_PHOTO_RESOURCE");
    expect(JSON.stringify(d)).not.toContain("SENTINEL_PHOTO_RESOURCE");
    const logged = JSON.stringify([console.error.mock.calls, console.log.mock.calls]);
    expect(logged).not.toContain("SENTINEL_PHOTO_RESOURCE");
  });
});

describe("getPlaceDetails input and failures", () => {
  it("accepts normal Place IDs and encodes them", async () => {
    const r = await details("ChIJ_A/odd id");
    expect(r.status).toBe("ok");
    expect(urls[0]).toContain("/places/v1/places/ChIJ_A%2Fodd%20id");
  });
  it("rejects empty, non-string and oversized IDs before any request", async () => {
    for (const bad of ["", 42, null, "x".repeat(513)]) {
      await expect(details(bad)).rejects.toBeTruthy();
    }
    expect(urls).toEqual([]);
  });
  it("unknown or obsolete IDs return unavailable", async () => {
    for (const status of [404, 400, 500]) {
      detailsStatus = status;
      expect((await details("ChIJ_gone")).status).toBe("unavailable");
    }
  });
});

describe("nothing from Places is persisted", () => {
  it("phone storage holds only {id} entries after loading results and details", async () => {
    const m = fakeStorage({ "nsh.migrations.places-v1": "done" });
    const { toggleSavedSpot } = await import("@/lib/spots");
    const r = await search();
    toggleSavedSpot(r.places[0].id);
    await details(r.places[0].id);
    const all = [...m.values()].join("|");
    for (const v of ["Blue Bottle", "1 Main", "OpenData", "Ana", "lh3", "maps/photo", "SENTINEL"]) {
      expect(all).not.toContain(v);
    }
    expect(JSON.parse(m.get("nsh.savedSpots"))).toEqual([{ id: "ChIJ_A" }]);
    delete globalThis.window;
  });
});
