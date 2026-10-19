import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { isScenicDrive, SCENIC_QUERIES } from "@/lib/scenic";
import { suggestions } from "@/lib/activity-images";

const pickSrc = readFileSync("src/routes/pick.tsx", "utf8");
const nearbySrc = readFileSync("src/routes/nearby.tsx", "utf8");

function validate(k: unknown) {
  // Same logic as validateNearbySearch in nearby.tsx (checked below by source).
  return k === "meetings" || k === "scenic" ? { k } : {};
}

describe("scenic drive detection", () => {
  it("built-in sunset-drive and sunrise-drive are scenic", () => {
    for (const id of ["sunset-drive", "sunrise-drive"]) {
      const s = suggestions.find((x) => x.id === id)!;
      expect(s).toBeDefined();
      expect(isScenicDrive(s)).toBe(true);
    }
  });

  it("strict AI title maps to scenic", () => {
    expect(isScenicDrive({ id: "ai-1", title: "Drive somewhere with a view" })).toBe(true);
  });

  it("unrelated titles are not scenic", () => {
    for (const title of [
      "Driving range session",
      "Drive to the store",
      "Sunset walk",
      "Test drive a new recipe",
    ]) {
      expect(isScenicDrive({ id: "ai-x", title })).toBe(false);
    }
  });

  it("uses only the four approved Maps queries", () => {
    expect([...SCENIC_QUERIES]).toEqual([
      "scenic overlook",
      "waterfront park",
      "park with a view",
      "nature preserve",
    ]);
  });
});

describe("Pick scenic CTA", () => {
  const start = pickSrc.indexOf("isScenicDrive(current) && (");
  const branch = pickSrc.slice(start, pickSrc.indexOf("FIND A VIEW NEAR ME") + 30);
  it("goes to /nearby with only the fixed scenic token", () => {
    expect(start).toBeGreaterThan(0);
    expect(branch).toContain('navigate({ to: "/nearby", search: { k: "scenic" } })');
    expect(branch).toContain("FIND A VIEW NEAR ME");
  });
  it("scenic branch never goes to /hour, marks liked, or carries card text", () => {
    expect(branch).not.toContain("/hour");
    expect(branch).not.toContain("markLiked");
    expect(branch).not.toContain("current.title");
    expect(branch).not.toContain("firstStep");
  });
  it("renders exactly once, above the OR TRY alternates", () => {
    expect(pickSrc.split("FIND A VIEW NEAR ME").length - 1).toBe(1);
    expect(pickSrc.indexOf("FIND A VIEW NEAR ME")).toBeLessThan(pickSrc.indexOf("<AltPicks"));
    expect(pickSrc).toContain("{isScenicDrive(current) ? null : carGuard ? (");
    expect(pickSrc).toContain("FIND A PLACE NEAR ME");
  });
  it("non-scenic TRY THIS still goes to /hour", () => {
    expect(pickSrc).toContain('to: "/hour",\n                    search: { m: profile.minutes, a: current.title }');
  });
});

describe("Nearby scenic mode", () => {
  it("accepts scenic and meetings, rejects anything else", () => {
    expect(validate("scenic")).toEqual({ k: "scenic" });
    expect(validate("meetings")).toEqual({ k: "meetings" });
    expect(validate("dog park")).toEqual({});
    expect(validate("Drive somewhere with a view")).toEqual({});
    expect(validate("")).toEqual({});
    expect(nearbySrc).toContain('return k === "meetings" || k === "scenic" ? { k } : {};');
  });
  it("scenic query comes only from SCENIC_QUERIES", () => {
    expect(nearbySrc).toContain("? SCENIC_QUERIES[seed % SCENIC_QUERIES.length]!");
    expect(nearbySrc).toContain("Views near you");
  });
  it("location is only requested from requestLocation", () => {
    expect(nearbySrc.match(/getPosition\(/g)?.length).toBe(1);
    expect(nearbySrc.indexOf("getPosition(")).toBeGreaterThan(
      nearbySrc.indexOf("const requestLocation"),
    );
  });
  it("Speed Pass 1 settings and meetings queries are unchanged", () => {
    expect(nearbySrc).toContain("resultLimit: 9, includePhotos: true");
    expect(nearbySrc).toContain('"AA meeting"');
    expect(nearbySrc).toContain('"community center support group"');
  });
});

import {
  isCarDriveStep,
  MIN_SCENIC_DRIVE_MINUTES,
  SCENIC_MAX_MILES,
  SCENIC_TIME_OPTIONS,
  scenicFits,
  scenicMaxMiles,
  SCENIC_TIMER_LABEL,
} from "@/lib/scenic";
import { timeOptions, defaultProfile } from "@/lib/profile";
import { cardTags, CAR_GUARD_STEP, fitsBuiltIn } from "@/routes/pick";

describe("scenic locality and time fit", () => {
  it("every time option has an explicit distance cap", () => {
    expect(Object.keys(SCENIC_MAX_MILES).map(Number)).toEqual([...timeOptions]);
    expect(SCENIC_MAX_MILES).toEqual({ 5: 1.5, 10: 3, 15: 5, 20: 7, 30: 10, 60: 15 });
    expect(scenicMaxMiles(45)).toBe(10);
    expect(scenicMaxMiles(1)).toBe(1.5);
  });

  it("scenic ideas are impossible below 30 minutes, even if AI claims shorter", () => {
    expect(MIN_SCENIC_DRIVE_MINUTES).toBe(30);
    for (const m of [5, 10, 15, 20]) {
      expect(scenicFits(5, m)).toBe(false);
      expect(scenicFits(10, m)).toBe(false);
    }
    expect(scenicFits(30, 30)).toBe(true);
    expect(scenicFits(45, 30)).toBe(false);
    expect(scenicFits(undefined, 60)).toBe(false);
  });

  it("built-in scenic: none below 30, sunset at 30, sunrise only at 60", () => {
    const sunset = suggestions.find((s) => s.id === "sunset-drive")!;
    const sunrise = suggestions.find((s) => s.id === "sunrise-drive")!;
    for (const m of [5, 10, 15, 20]) {
      expect(fitsBuiltIn(sunset, m)).toBe(false);
      expect(fitsBuiltIn(sunrise, m)).toBe(false);
    }
    expect(fitsBuiltIn(sunset, 30)).toBe(true);
    expect(fitsBuiltIn(sunrise, 30)).toBe(false);
    expect(fitsBuiltIn(sunrise, 60)).toBe(true);
  });

  it("every built-in fallback shown fits the chosen time", () => {
    for (const m of timeOptions) {
      for (const s of suggestions.filter((x) => fitsBuiltIn(x, m))) {
        expect(s.minutes).toBeLessThanOrEqual(m);
      }
    }
  });

  it("Pick filters the built-in deck and tiles with fitsBuiltIn", () => {
    expect(pickSrc).toContain("fallback.filter((s) => fitsBuiltIn(s, profile.minutes))");
    expect(pickSrc).toContain("rankedFor(profile, c).filter((s) => fitsBuiltIn(s, profile.minutes))");
    expect(pickSrc).toContain("scenicFits(a.minutes, profile.minutes)");
  });

  it("no false Fits on over-time cards", () => {
    const p = { ...defaultProfile, minutes: 10 };
    const over = cardTags(p, { minutes: 45 });
    expect(over.some((t) => t.label === "Fits 10 min")).toBe(false);
    expect(over.some((t) => t.kind === "time")).toBe(false);
    expect(cardTags(p, { minutes: 10 }).some((t) => t.label === "Fits 10 min")).toBe(true);
  });
});

describe("tighter scenic titles", () => {
  it("drive-in wording is not scenic", () => {
    expect(isScenicDrive({ id: "a", title: "Drive-in sunset movie" })).toBe(false);
    expect(isScenicDrive({ id: "a", title: "Drive in movie at sunset" })).toBe(false);
    expect(isScenicDrive({ id: "a", title: "Drive somewhere with a sunset view" })).toBe(true);
    expect(isScenicDrive({ id: "a", title: "Ride to see the sunset view" })).toBe(false);
  });
});

describe("isCarDriveStep", () => {
  it("matches only explicit car trip phrases", () => {
    for (const s of [
      "Drive to the lake",
      "Drive over to the park",
      "Drive out to the edge of town",
      "Drive toward the hills",
      "Drive somewhere quiet",
      "Start driving to the river",
      "Get in your car and go",
      "Hop in the car",
      "Take the car out",
    ])
      expect(isCarDriveStep(s)).toBe(true);
  });
  it("ignores false positives", () => {
    for (const s of [
      "Drive",
      "Driving feels good",
      "Drive-in movie night",
      "Find a drive in theater",
      "Test-drive a recipe",
      "Test drive the new game",
      "Hit the driving range",
      "Drive the ball down the fairway",
      "Ride your bike to the park",
      "Go horseback riding",
      "Take a rideshare",
      undefined,
    ])
      expect(isCarDriveStep(s)).toBe(false);
  });
  it("guarded AI card shows the replacement step and never goes to /hour", () => {
    expect(CAR_GUARD_STEP).toBe(
      "Pick your destination or route first. Need a place? Tap FIND A PLACE NEAR ME below.",
    );
    const g0 = pickSrc.indexOf("null : carGuard ? (");
    const guard = pickSrc.slice(g0, pickSrc.indexOf(") : (", g0));
    expect(guard).toContain("FIND A PLACE NEAR ME");
    expect(guard).toContain('navigate({ to: "/nearby" })');
    expect(guard).not.toContain("/hour");
    expect(guard).not.toContain("markLiked");
    expect(pickSrc).toContain("carGuard ? CAR_GUARD_STEP : current.firstStep");
  });
});

describe("scenic CTA and Nearby scenic mode", () => {
  it("FIND A VIEW NEAR ME does not mark liked; TRY THIS still does", () => {
    const scenicBtn = pickSrc.slice(
      pickSrc.indexOf("isScenicDrive(current) && ("),
      pickSrc.indexOf("FIND A VIEW NEAR ME"),
    );
    expect(scenicBtn).not.toContain("markLiked");
    const tryBtn = pickSrc.slice(pickSrc.indexOf('to: "/hour"') - 200, pickSrc.indexOf('to: "/hour"'));
    expect(tryBtn).toContain("markLiked(current.id)");
  });

  it("scenic place card has START MY N MIN with the generic label only", () => {
    expect(SCENIC_TIMER_LABEL).toBe("Scenic drive");
    const start = nearbySrc.slice(nearbySrc.indexOf("{scenic ? ("), nearbySrc.indexOf("START MY"));
    expect(start).toContain("search: { m: profile.minutes, a: SCENIC_TIMER_LABEL }");
    expect(start).toContain("markLiked(placeRef(p.id))");
    for (const bad of ["p.name", "address", "mapsUri", "query", "a: p."]) expect(start).not.toContain(bad);
    expect(nearbySrc).toContain("START MY {profile.minutes} MIN");
    expect(nearbySrc.match(/TRY THIS/g)?.length).toBe(1);
    expect(nearbySrc.match(/to: "\/hour"/g)?.length).toBe(1);
  });

  it("scenic time choices are 30 and 60 only; others keep all six", () => {
    expect([...SCENIC_TIME_OPTIONS]).toEqual([30, 60]);
    expect(nearbySrc).toContain("scenic ? SCENIC_TIME_OPTIONS : timeOptions");
    expect([...timeOptions]).toEqual([5, 10, 15, 20, 30, 60]);
  });

  it("below 30 min no search runs and the message shows", () => {
    expect(nearbySrc).toContain(
      "const scenicBlocked = scenic && (!loaded || profile.minutes < MIN_SCENIC_DRIVE_MINUTES);",
    );
    expect(nearbySrc).toContain("enabled: !!coords && !scenicBlocked,");
    expect(nearbySrc).toContain("Give yourself at least 30 minutes for a scenic drive.");
    expect(nearbySrc).toContain("{!scenicBlocked && options.length > 0 && (");
    expect(nearbySrc).toContain("{!scenicBlocked && !coords && !denied && (");
  });

  it("scenic sends maxDistanceMiles and adds it to the key; others do not", () => {
    expect(nearbySrc).toContain("...(scenic ? { maxDistanceMiles: maxMiles } : {})");
    expect(nearbySrc).toContain(".concat(scenic ? [maxMiles!] : [])");
  });

  it("real place cards render no WhyChip", () => {
    expect(nearbySrc).not.toContain("WhyChip");
    expect(nearbySrc).not.toContain("whyTags");
    expect(pickSrc).toContain("<WhyChip");
  });
});

