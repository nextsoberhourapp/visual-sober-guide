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
  const branch = pickSrc.slice(
    pickSrc.indexOf("isScenicDrive(current) ?"),
    pickSrc.indexOf("TRY THIS"),
  );
  it("goes to /nearby with only the fixed scenic token", () => {
    expect(branch).toContain('navigate({ to: "/nearby", search: { k: "scenic" } })');
    expect(branch).toContain("FIND A VIEW NEAR ME");
  });
  it("scenic branch never goes to /hour or carries card text", () => {
    const scenicPart = branch.slice(0, branch.indexOf(") : ("));
    expect(scenicPart).not.toContain("/hour");
    expect(scenicPart).not.toContain("current.title");
    expect(scenicPart).not.toContain("firstStep");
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
