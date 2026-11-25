import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { suggestions, rankedFor } from "@/lib/activity-images";
import { fitsBuiltIn } from "@/lib/scenic";
import { defaultProfile } from "@/lib/profile";
import {
  BREATHING_ACTIVITY,
  FALLBACK_HEADING,
  FALLBACK_LINE,
  buildMomentDeck,
} from "@/components/MomentResult";

const src = readFileSync("src/components/MomentResult.tsx", "utf8");
const route = readFileSync("src/routes/moment.tsx", "utf8");
const allIds = suggestions.map((s) => s.id);
const deck = (p: typeof defaultProfile, m: number) =>
  rankedFor(p).filter((s) => fitsBuiltIn(s, m));
const back = (p: typeof defaultProfile, m: number) =>
  rankedFor({ ...p, rejected: [] }).filter((s) => fitsBuiltIn(s, m));

describe("I NEED HELP NOW empty state", () => {
  it("wording is exact", () => {
    expect(FALLBACK_HEADING).toBe("Let's try another way.");
    expect(FALLBACK_LINE).toBe("No activity ideas fit right now. You still have options.");
    expect(BREATHING_ACTIVITY).toBe("Box breathing");
    expect(src).toContain("Start a breathing timer · {minutes} min");
    expect(src).toContain("Talk to someone");
    expect(src).toContain("Call 988");
    expect(src).not.toContain("Call or text 988");
    expect(src).toContain("Show ideas I skipped before");
    expect(src).toContain("Change time");
  });

  it("never shows the dead 'Finding something' line, even while AI loads or fails", () => {
    expect(src).not.toContain("Finding something for right now");
    // empty deck → fallback card, regardless of ai.isLoading / error
    expect(src).not.toMatch(/\) : ai\.isLoading \?/);
    expect(src).toContain('data-testid="moment-fallback"');
  });

  it("buttons go to the right places", () => {
    expect(src).toContain('navigate({ to: "/hour", search: { m: minutes, a: BREATHING_ACTIVITY } })');
    expect(src).toContain('navigate({ to: "/support" })');
    expect(src).toContain('href="tel:988"');
    expect(route).toContain("onChangeTime={() => setStep(0)}");
  });

  it("AI OFF + every idea skipped (returning user) → empty built-in deck at 5 and 15 min", () => {
    const p = { ...defaultProfile, rejected: allIds };
    expect(deck(p, 5)).toHaveLength(0);
    expect(deck(p, 15)).toHaveLength(0);
    expect(buildMomentDeck([], [], false)).toHaveLength(0);
  });

  it("repeated SOMETHING DIFFERENT exhausts the deck", () => {
    let p = { ...defaultProfile, rejected: [] as string[] };
    let n = deck(p, 15).length;
    expect(n).toBeGreaterThan(0);
    while (n > 0) {
      p = { ...p, rejected: [...p.rejected, deck(p, 15)[0]!.id] };
      n = deck(p, 15).length;
    }
    expect(deck(p, 15)).toHaveLength(0);
  });

  it("opt-in brings skipped ideas back without touching the saved list", () => {
    const rejected = allIds.slice();
    const p = { ...defaultProfile, rejected };
    const before = JSON.stringify(p);
    expect(back(p, 15).length).toBeGreaterThan(0);
    expect(JSON.stringify(p)).toBe(before);
    expect(src).toContain("rankedFor({ ...profile, rejected: [] })");
  });

  it("opt-in still respects time and seated limits", () => {
    const p = { ...defaultProfile, rejected: allIds, body: "seated" as const };
    for (const m of [5, 15]) {
      for (const s of back(p, m)) {
        expect(s.minutes).toBeLessThanOrEqual(m);
        expect(s.activeOnly && p.body === "seated").toBeFalsy();
      }
    }
  });

  it("late AI answer after opt-in does not replace the card being read", () => {
    const ai = [{ id: "ai-1" }];
    const list = [{ id: "b-1" }, { id: "b-2" }];
    expect(buildMomentDeck(ai, list, true)[0]!.id).toBe("b-1");
    // normal mode unchanged: AI first
    expect(buildMomentDeck(ai, list, false)[0]!.id).toBe("ai-1");
  });

  it("existing guards and actions are untouched", () => {
    for (const t of ["START THIS", "FIND A PLACE NEAR ME", "FIND A VIEW NEAR ME", "SOMETHING DIFFERENT", "SURPRISE ME"])
      expect(src).toContain(t);
    expect(src).toContain("withAiConsent(");
    expect(src).toContain('answers.tone === "spiritual"');
  });
});
