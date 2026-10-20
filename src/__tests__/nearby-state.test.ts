import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { defaultProfile, type Profile } from "@/lib/profile";
import { parseMomentMinutes, syncMomentMinutes } from "@/lib/moment-minutes";
import { applyLocationResult, classifyGeoError, type LocState } from "@/lib/location-state";
import { openHoursLabel, SEARCH_FIELD_MASK, SEARCH_FIELD_MASK_NO_PHOTOS } from "@/lib/nearby.functions";

const src = (p: string) => readFileSync(p, "utf8");

describe("moment time sync", () => {
  const saved: Profile = {
    ...defaultProfile,
    name: "Sam",
    minutes: 15,
    triggers: ["Stress"],
    interests: ["quiet"],
    voice: "Warm",
    contacts: [{ id: "x", name: "Jo", role: "Friend", phone: "1" }],
  };

  it("valid m=30 patches only minutes", () => {
    const next = syncMomentMinutes(saved, parseMomentMinutes("30"));
    expect(next).toEqual({ ...saved, minutes: 30 });
  });
  it("equal value causes no write", () => {
    expect(syncMomentMinutes({ ...saved, minutes: 30 }, 30)).toBeNull();
  });
  it("invalid or missing m is rejected", () => {
    for (const v of [undefined, "abc", "30.5", 30.5, 0, -10, "0", [30], 45, "30abc", ""])
      expect(parseMomentMinutes(v)).toBeUndefined();
    expect(syncMomentMinutes(saved, undefined)).toBeNull();
  });
  it("moment waits for load and writes once per mount", () => {
    const s = src("src/routes/moment.tsx");
    expect(s).toMatch(/if \(!ready \|\| m === undefined \|\| synced\.current\) return;/);
    expect(s).toMatch(/\}, \[ready, m\]\);/);
    expect(s).toMatch(/syncMomentMinutes\(loadProfile\(\), m\)/);
  });
  it("repeated sync on the result is a no-op", () => {
    const once = syncMomentMinutes(saved, 30)!;
    expect(syncMomentMinutes(once, 30)).toBeNull();
  });
});

describe("geolocation classification and state", () => {
  const base: LocState = { coords: null, denied: false, locError: null };
  it("maps web error codes", () => {
    expect(classifyGeoError({ code: 1 })).toBe("denied");
    expect(classifyGeoError({ code: 3 })).toBe("timeout");
    expect(classifyGeoError({ code: 2 })).toBe("unavailable");
    expect(classifyGeoError(new Error("something odd"))).toBe("unavailable");
    expect(classifyGeoError(undefined)).toBe("unavailable");
  });
  it("failure then success clears the message", () => {
    const a = applyLocationResult(base, { status: "timeout" }, 1, 1);
    expect(a.locError).toBe("timeout");
    const b = applyLocationResult(a, { status: "ok", lat: 1, lng: 2 }, 2, 2);
    expect(b).toEqual({ coords: { lat: 1, lng: 2 }, denied: false, locError: null });
  });
  it("timeout and unavailable never set denied; denied does", () => {
    expect(applyLocationResult(base, { status: "timeout" }, 1, 1).denied).toBe(false);
    expect(applyLocationResult(base, { status: "unavailable" }, 1, 1).denied).toBe(false);
    expect(applyLocationResult(base, { status: "denied" }, 1, 1).denied).toBe(true);
  });
  it("older failure after newer success is ignored", () => {
    const ok = applyLocationResult(base, { status: "ok", lat: 1, lng: 2 }, 2, 2);
    expect(applyLocationResult(ok, { status: "denied" }, 1, 2)).toBe(ok);
  });
  it("location is only requested from the tap handler", () => {
    const s = src("src/routes/nearby.tsx");
    expect(s.match(/getPosition\(/g)?.length).toBe(1);
    expect(s).toMatch(/const requestLocation = \(\) => \{[\s\S]*?getPosition\(/);
    expect(s).toContain("We couldn&apos;t get your location. Tap USE MY LOCATION to try again.");
  });
});

describe("hours", () => {
  afterEach(() => vi.useRealTimers());
  it("no server-day indexing", () => {
    const s = src("src/lib/nearby.functions.ts");
    expect(s).not.toMatch(/getDay\(/);
    expect(s).not.toMatch(/weekdayDescriptions/);
    expect(SEARCH_FIELD_MASK).not.toContain("weekdayDescriptions");
    expect(SEARCH_FIELD_MASK_NO_PHOTOS).toContain("places.currentOpeningHours.openNow");
    expect(s).not.toMatch(/timeZone|timezone/i);
  });
  it("openNow drives the label only", () => {
    expect(openHoursLabel({ openNow: true })).toBe("Open now");
    expect(openHoursLabel({ openNow: false })).toBeNull();
    expect(openHoursLabel({})).toBeNull();
    expect(openHoursLabel(undefined)).toBeNull();
  });
  it("server clock has no effect", () => {
    vi.useFakeTimers();
    for (const d of ["2026-10-19T12:00:00Z", "2026-10-24T03:00:00Z"]) {
      vi.setSystemTime(new Date(d));
      expect(openHoursLabel({ openNow: true })).toBe("Open now");
    }
  });
});
