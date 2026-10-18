import { afterEach, describe, expect, it } from "vitest";
import {
  loadSavedSpots,
  migratePlacesV1,
  PLACES_MIGRATION_KEY,
  placeRef,
  removeSavedSpot,
  SPOT_KEY,
  toggleSavedSpot,
} from "@/lib/spots";
import { markLiked, markRejected } from "@/lib/profile";
import { fakeStorage } from "./helpers/storage";

const old = [
  {
    id: "ChIJ_A",
    name: "Blue Bottle",
    address: "1 Main",
    phone: "555",
    photo: "https://x/p",
    mapsUri: "m",
    website: "w",
    description: "Cafe",
  },
  { id: "ChIJ_B", name: "City Park", address: "2 Main" },
  { id: "ChIJ_C", name: "Starbucks" },
  { id: "ChIJ_D", name: "Starbucks" },
  { name: "no id" },
  "junk",
];

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

describe("saved spots: ID-only storage", () => {
  it("migrates old full objects to [{id}] keeping order, skipping bad entries", () => {
    const m = fakeStorage({ [SPOT_KEY]: JSON.stringify(old) });
    migratePlacesV1(new Set());
    expect(JSON.parse(m.get(SPOT_KEY)!)).toEqual([
      { id: "ChIJ_A" },
      { id: "ChIJ_B" },
      { id: "ChIJ_C" },
      { id: "ChIJ_D" },
    ]);
    const again = m.get(SPOT_KEY);
    expect(loadSavedSpots()).toEqual(JSON.parse(again!));
    expect(m.get(SPOT_KEY)).toBe(again);
  });

  it("toggle and remove keep the ID-only shape", () => {
    const m = fakeStorage({ [PLACES_MIGRATION_KEY]: "done" });
    toggleSavedSpot("ChIJ_X");
    toggleSavedSpot("ChIJ_Y");
    expect(JSON.parse(m.get(SPOT_KEY)!)).toEqual([{ id: "ChIJ_Y" }, { id: "ChIJ_X" }]);
    removeSavedSpot("ChIJ_Y");
    toggleSavedSpot("ChIJ_X");
    expect(JSON.parse(m.get(SPOT_KEY)!)).toEqual([]);
  });

  it("loading never writes place details back to storage", () => {
    const m = fakeStorage({ [PLACES_MIGRATION_KEY]: "done", [SPOT_KEY]: JSON.stringify(old) });
    loadSavedSpots();
    const stored = m.get(SPOT_KEY)!;
    for (const v of ["Blue Bottle", "1 Main", "555", "https://x/p", "Cafe"]) {
      expect(stored).not.toContain(v);
    }
  });
});

describe("liked/rejected one-time migration", () => {
  const profile = {
    name: "Sam",
    minutes: 30,
    contacts: [{ id: "c1", name: "Jess", role: "Sister", phone: "1" }],
    liked: ["Blue Bottle", "berry-spritz", "Starbucks", "some AI idea", "place:ChIJ_Z"],
    rejected: ["City Park", "Unknown Cafe"],
  };

  function setup() {
    return fakeStorage({
      [SPOT_KEY]: JSON.stringify(old),
      "nsh.profile": JSON.stringify(profile),
    });
  }

  it("converts exact unambiguous names, keeps IDs, removes the rest once", () => {
    const m = setup();
    migratePlacesV1(new Set(["berry-spritz"]));
    const p = JSON.parse(m.get("nsh.profile")!);
    expect(p.liked).toEqual([placeRef("ChIJ_A"), "berry-spritz", "place:ChIJ_Z"]);
    expect(p.rejected).toEqual([placeRef("ChIJ_B")]);
  });

  it("leaves every other profile field unchanged", () => {
    const m = setup();
    migratePlacesV1(new Set());
    const { liked: _l, rejected: _r, ...rest } = JSON.parse(m.get("nsh.profile")!);
    const { liked: _l2, rejected: _r2, ...orig } = profile;
    expect(rest).toEqual(orig);
  });

  it("runs only once: later non-Maps likes/rejections survive", () => {
    const m = setup();
    migratePlacesV1(new Set());
    markLiked("AI idea after update");
    markRejected("another-id");
    migratePlacesV1(new Set());
    const p = JSON.parse(m.get("nsh.profile")!);
    expect(p.liked).toContain("AI idea after update");
    expect(p.rejected).toContain("another-id");
    expect(m.get(PLACES_MIGRATION_KEY)).toBe("done");
  });

  it("future Find Nearby entries are place:<id>, never the name", () => {
    expect(placeRef("ChIJ_Q")).toBe("place:ChIJ_Q");
  });
});
