import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { execSync } from "node:child_process";
import { photoFor } from "@/lib/activity-photo";
import { categoryImages } from "@/lib/activity-images";
import {
  PLANS_KEY, NEUTRAL_PLAN_IMAGE, getPlan, pickPlanImages, planImageCandidates, savePlan, type PlanIdea,
} from "@/lib/saved-plans";

const START = "e0cbdb6";
const general = photoFor("", undefined, undefined);

describe("Batch C", () => {
  beforeEach(() => {
    const m = new Map<string, string>();
    (globalThis as Record<string, unknown>)["localStorage"] = {
      getItem: (k: string) => m.get(k) ?? null,
      setItem: (k: string, v: string) => void m.set(k, String(v)),
      removeItem: (k: string) => void m.delete(k),
      clear: () => m.clear(),
    };
  });

  it("1. saved plan stores only the category label, no image paths", () => {
    const r = savePlan({
      windowLabel: "Tonight", minutes: 60, drink: null,
      ideas: [{ title: "Paint a mug", caption: "Use what you have", category: "creative", image: "/x.jpg" } as never],
    });
    expect(r.ok).toBe(true);
    const raw = localStorage.getItem(PLANS_KEY)!;
    const idea = JSON.parse(raw).plans[0].ideas[0];
    expect(idea).toEqual({ title: "Paint a mug", caption: "Use what you have", category: "creative" });
    expect(raw).not.toMatch(/\.(jpg|jpeg|png|webp)/);
  });

  it("2. old plan without categories still opens with pictures", () => {
    localStorage.setItem(PLANS_KEY, JSON.stringify({ v: 1, plans: [{
      id: "old", name: "Old", createdAt: 1, lastUsedAt: 1, windowLabel: "Tonight", minutes: 60, drink: null,
      ideas: [{ title: "Walk the block", caption: "Fresh air" }, { title: "Call a friend", caption: "Say hi" }],
    }] }));
    const plan = getPlan("old")!;
    expect(plan.ideas).toHaveLength(2);
    const imgs = pickPlanImages(plan.ideas);
    expect(imgs.every((x) => typeof x === "string" && x.length > 0)).toBe(true);
  });

  it("3. two ideas never share a picture", () => {
    const ideas: PlanIdea[] = [
      { title: "Walk the block", caption: "Fresh air", category: "outside" },
      { title: "Walk the park", caption: "Fresh air", category: "outside" },
    ];
    const [a, b] = pickPlanImages(ideas);
    expect(a).not.toBe(b);
  });

  it("4. second idea gets the next relevant candidate from its list", () => {
    const ideas: PlanIdea[] = [
      { title: "Paint a mug", caption: "Grab a brush", category: "creative" },
      { title: "Paint a card", caption: "Grab a brush", category: "creative" },
    ];
    const [a, b] = pickPlanImages(ideas);
    const expected = planImageCandidates(ideas[1]!).find((c) => c !== a) ?? NEUTRAL_PLAN_IMAGE;
    expect(b).toBe(expected);
  });

  it("5. no different relevant candidate -> neutral Blueprint picture", () => {
    const one: PlanIdea = { title: "Sketch", caption: "Sketch", category: "creative" };
    const cands = planImageCandidates(one);
    // Force a case where every candidate of idea 2 is used by idea 1's pick.
    const ideas: PlanIdea[] = cands.length === 1 ? [one, { ...one, title: "Sketch again" }] : [one, one];
    const imgs = pickPlanImages(ideas);
    if (cands.length === 1) expect(imgs[1]).toBe(NEUTRAL_PLAN_IMAGE);
    for (const x of imgs) expect([...cands, NEUTRAL_PLAN_IMAGE]).toContain(x);
    // Generic guarantee: a third identical idea after all candidates are used gets the neutral picture.
    const many = pickPlanImages(Array.from({ length: cands.length + 1 }, () => one));
    expect(many[cands.length]).toBe(NEUTRAL_PLAN_IMAGE);
  });

  it("6. pour-over with creative category gets a creative-related picture", () => {
    const [img] = pickPlanImages([{ title: "Brew a slow pour-over", caption: "", category: "creative" }]);
    expect(img).not.toBe(categoryImages.outside);
    expect(planImageCandidates({ title: "Brew a slow pour-over", caption: "", category: "creative" })).toContain(categoryImages.creative);
  });

  it("7. styles.css: only --scrim and --scrim-warm changed; no image file changed", () => {
    const diff = execSync(`git diff ${START} e4dc032 -- src/styles.css`).toString();
    const changed = diff.split("\n").filter((l) => /^[+-](?![+-])/.test(l));
    expect(changed.length).toBeGreaterThan(0);
    for (const l of changed) expect(l).toMatch(/oklch\((0\.16 0\.02 250|0\.2 0\.04 55) \/ [\d.]+\) \d+%,?$/);
    const files = execSync(`git diff --name-only ${START} e4dc032`).toString();
    expect(files).not.toMatch(/\.(jpg|jpeg|png|webp|svg)$/m);
    expect(readFileSync("src/styles.css", "utf8")).toContain("--scrim-warm");
  });

  it("9. no category, no keyword match -> Blueprint picture, not the general default", () => {
    const [img] = pickPlanImages([{ title: "Sit quietly for a while", caption: "" }]);
    expect(img).toBe(NEUTRAL_PLAN_IMAGE);
    expect(img).not.toBe(general);
  });
});
