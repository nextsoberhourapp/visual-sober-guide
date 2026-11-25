import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { suggestions, rankedFor } from "@/lib/activity-images";
import { fitsBuiltIn } from "@/lib/scenic";
import { defaultProfile, type Category } from "@/lib/profile";
import { FALLBACK_HEADING, FALLBACK_LINE, BREATHING_ACTIVITY } from "@/components/MomentResult";
import {
  PICK_BREATHING_ACTIVITY,
  PICK_FALLBACK_HEADING,
  PICK_FALLBACK_LINE,
  buildPickDeck,
  otherGroupTops,
} from "@/routes/pick";

const src = readFileSync("src/routes/pick.tsx", "utf8");
const allIds = suggestions.map((s) => s.id);
const deck = (p: typeof defaultProfile, k: Category, m: number) =>
  rankedFor(p, k).filter((s) => fitsBuiltIn(s, m));
const back = (p: typeof defaultProfile, k: Category, m: number) =>
  rankedFor({ ...p, rejected: [] }, k).filter((s) => fitsBuiltIn(s, m));
const affected: Category[] = ["outside", "social"];

describe("/pick empty state", () => {
  it("wording matches I NEED HELP NOW exactly, defined in pick.tsx itself", () => {
    expect(PICK_FALLBACK_HEADING).toBe(FALLBACK_HEADING);
    expect(PICK_FALLBACK_LINE).toBe(FALLBACK_LINE);
    expect(PICK_BREATHING_ACTIVITY).toBe(BREATHING_ACTIVITY);
    expect(src).not.toContain("@/components/MomentResult");
    expect(src).toContain("Start a breathing timer · {minutes} min");
    expect(src).toContain("Talk to someone");
    expect(src).toContain("Call 988");
    expect(src).toContain("Choose another kind of activity");
    expect(src).toContain("Show ideas I skipped before");
  });

  it("no dead 'Pick a different kind of thing' line; fallback card instead", () => {
    expect(src).not.toContain("Pick a different kind of thing for this hour.");
    expect(src).toContain('data-testid="pick-fallback"');
  });

  it("never shows an empty 'Try one of these instead' section", () => {
    expect(src).toContain("{!current && otherTops.length > 0 && (");
  });

  it("empty deck shows the fallback even while AI is loading", () => {
    expect(src).not.toMatch(/\) : ai\.isLoading \?/);
    expect(src).not.toContain("<LoadingMessage");
  });

  it("filters groups with ideas BEFORE taking three", () => {
    const all: Category[] = ["drink", "outside", "move", "social", "quiet"];
    const has = new Set<Category>(["move", "social", "quiet"]);
    const r = otherGroupTops(all, undefined, (c) => (has.has(c) ? c : undefined));
    expect(r.map((x) => x.c)).toEqual(["move", "social", "quiet"]);
    expect(otherGroupTops(all, "move", () => 1)).toHaveLength(3);
    expect(otherGroupTops(all, undefined, () => undefined)).toHaveLength(0);
  });

  it("SOMETHING DIFFERENT refreshes the profile right after saving the skip", () => {
    expect(src).toMatch(/markRejected\(current\.id\);[\s\S]{0,200}setProfile\(loadProfile\(\)\)/);
  });

  it("buttons go to the right places", () => {
    expect(src).toContain('navigate({ to: "/hour", search: { m: minutes, a: PICK_BREATHING_ACTIVITY } })');
    expect(src).toContain('to="/support"');
    expect(src).toContain('href="tel:988"');
    expect(src).toContain('to="/activities"');
  });

  for (const k of affected) {
    it(`${k}: AI OFF + every idea skipped → empty deck at 5 and 15 min`, () => {
      const p = { ...defaultProfile, rejected: allIds };
      expect(deck(p, k, 5)).toHaveLength(0);
      expect(deck(p, k, 15)).toHaveLength(0);
      expect(buildPickDeck([], [], false)).toHaveLength(0);
    });

    it(`${k}: repeated skips exhaust the group`, () => {
      let p = { ...defaultProfile, rejected: [] as string[] };
      expect(deck(p, k, 15).length).toBeGreaterThan(0);
      while (deck(p, k, 15).length) p = { ...p, rejected: [...p.rejected, deck(p, k, 15)[0]!.id] };
      expect(deck(p, k, 15)).toHaveLength(0);
    });

    it(`${k}: skipped ideas come back only on request; saved list unchanged; limits kept`, () => {
      const p = { ...defaultProfile, rejected: allIds.slice(), body: "seated" as const };
      const before = JSON.stringify(p);
      for (const m of [5, 15]) {
        for (const s of back(p, k, m)) {
          expect(s.minutes).toBeLessThanOrEqual(m);
          expect(s.activeOnly).toBeFalsy();
        }
      }
      expect(JSON.stringify(p)).toBe(before);
    });
  }

  it("brought-back ideas use the same rules path, saved skips never written", () => {
    expect(src).toContain("rankedFor({ ...profile, rejected: [] }, k).filter((s) => fitsBuiltIn(s, profile.minutes))");
    expect(src).not.toMatch(/rejected:\s*\[\]\s*\}\s*\)\s*;?\s*\n?\s*saveProfile/);
    expect(src).toContain("useEffect(() => setShowSkipped(false), [k])");
  });

  it("late AI answer can't replace the card after 'Show ideas I skipped before'", () => {
    expect(buildPickDeck(["ai"], ["a", "b"], true)).toEqual(["a", "b"]);
    expect(buildPickDeck(["ai"], ["a"], false)).toEqual(["ai", "a"]);
  });

  it("AI consent and START THIS paths unchanged", () => {
    expect(src).toMatch(/withAiConsent\(\s*signal,\s*\(\) => askAi\(/);
    expect(src).toContain("enabled: ready && firstCardShown");
  });
});
