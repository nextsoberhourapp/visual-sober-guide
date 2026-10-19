import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import {
  CAR_GUARD_STEP,
  SCENIC_GUARD_STEP,
  fitsBuiltIn,
  isScenicDrive,
  momentAiFits,
} from "@/lib/scenic";
import { suggestions } from "@/lib/activity-images";

const src = readFileSync("src/components/MomentResult.tsx", "utf8");
const pick = readFileSync("src/routes/pick.tsx", "utf8");
const TIMES = [5, 10, 15, 20, 30, 60];

function block(label: string) {
  const end = src.indexOf(label);
  const start = src.lastIndexOf("<ActionButton", end);
  return src.slice(start, end);
}

describe("/moment time fit", () => {
  it("filters the built-in fallback with fitsBuiltIn on the chosen minutes", () => {
    expect(src).toContain("rankedFor(profile).filter((s) => fitsBuiltIn(s, minutes))");
    for (const m of TIMES)
      for (const s of suggestions.filter((x) => fitsBuiltIn(x, m))) {
        expect(s.minutes).toBeLessThanOrEqual(m);
        if (isScenicDrive(s)) expect(m).toBeGreaterThanOrEqual(30);
      }
  });
  it("filters every AI card with momentAiFits", () => {
    expect(src).toContain(".filter((a) => momentAiFits(a, minutes))");
  });
  it("scenic AI can't bypass the 30-min minimum with a fake short time", () => {
    for (const m of [5, 10, 15, 20])
      expect(momentAiFits({ title: "Sunset drive", minutes: 5 }, m)).toBe(false);
    expect(momentAiFits({ title: "Sunset drive", minutes: 30 }, 30)).toBe(true);
    expect(momentAiFits({ title: "Sunset drive", minutes: 45 }, 30)).toBe(false);
  });
  it("drops a 45-min planAhead idea at 10 min; keeps an in-time one", () => {
    expect(momentAiFits({ title: "Pottery class", minutes: 45 }, 10)).toBe(false);
    expect(momentAiFits({ title: "Call a friend", minutes: 10 }, 10)).toBe(true);
    expect(src).toContain('a.planAhead ? "Plan this soon · " : ""');
  });
  it("keeps the time eyebrow unchanged", () => {
    expect(src).toContain("Your {minutes} min adventure");
  });
});

describe("/moment destination guards", () => {
  it("scenic first move never says to start driving", () => {
    expect(SCENIC_GUARD_STEP).toBe(
      "Pick your destination or route first. Need a place? Tap FIND A VIEW NEAR ME below.",
    );
    expect(src).toMatch(/scenic\s*\?\s*SCENIC_GUARD_STEP/);
    expect(src).toContain("{firstMove}");
    expect(src).not.toContain("{current.firstStep}");
  });
  it("scenic shows FIND A VIEW NEAR ME, fixed token only, no like", () => {
    const b = block("FIND A VIEW NEAR ME");
    expect(b).toContain('navigate({ to: "/nearby", search: { k: "scenic" } })');
    expect(b).not.toContain("markLiked");
    expect(b).not.toMatch(/current\.|firstStep|why/);
    expect(src.indexOf("FIND A VIEW NEAR ME")).toBeLessThan(src.indexOf("START THIS"));
    expect(src).toMatch(/scenic \? \(\s*<ActionButton\s+icon=\{MapPin\}/);
  });
  it("car-driving AI step uses FIND A PLACE NEAR ME with plain /nearby", () => {
    expect(src).toContain("current.ai && !scenic && isCarDriveStep(current.firstStep)");
    expect(src).toMatch(/carGuard\s*\?\s*CAR_GUARD_STEP/);
    expect(CAR_GUARD_STEP).toContain("FIND A PLACE NEAR ME");
    const b = block("FIND A PLACE NEAR ME");
    expect(b).toContain('navigate({ to: "/nearby" })');
    expect(b).not.toContain("markLiked");
    expect(b).not.toMatch(/current\.|firstStep|why/);
  });
  it("ordinary START THIS is unchanged", () => {
    const b = block("START THIS");
    expect(b).toContain("markLiked(current.id)");
    expect(b).toContain('navigate({ to: "/hour", search: { m: minutes, a: current.title } })');
  });
});

describe("/pick unchanged", () => {
  it("still uses the shared helpers and keeps planAhead cards", () => {
    expect(pick).toContain("fallback.filter((s) => fitsBuiltIn(s, profile.minutes))");
    expect(pick).not.toContain("momentAiFits");
    expect(pick).toContain('a.planAhead ? "Plan this soon · " : ""');
  });
});
