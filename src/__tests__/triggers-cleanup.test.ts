import { afterEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { BUILTIN_TRIGGERS, buildAdventuresRequest, triggerTags } from "@/lib/ai-payload";
import { defaultProfile, loadProfile, whyTags } from "@/lib/profile";
import { rankedFor } from "@/lib/activity-images";

const store = new Map<string, string>();
(globalThis as any).window = {
  localStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
  },
};
afterEach(() => store.clear());

describe("default and stored triggers", () => {
  it("new profile has no triggers; missing field loads as []", () => {
    expect(defaultProfile.triggers).toEqual([]);
    store.set("nsh.profile", JSON.stringify({ name: "Sam" }));
    expect(loadProfile().triggers).toEqual([]);
  });
  it("stored arrays stay untouched, including legacy wording", () => {
    for (const t of [["End of day", "Crowd"], ["Lonely", "Celebrating"]]) {
      const raw = JSON.stringify({ triggers: t });
      store.set("nsh.profile", raw);
      expect(loadProfile().triggers).toEqual(t);
      expect(store.get("nsh.profile")).toBe(raw);
    }
  });
});

describe("AI trigger sanitizer", () => {
  it("normalizes legacy values without duplicates", () => {
    expect(triggerTags(["Lonely", "Celebrating", "Loneliness"])).toEqual(["Loneliness", "Celebration"]);
  });
  it("'Not sure' never reaches AI", () => {
    expect(triggerTags(["Not sure"])).toEqual([]);
    const req = buildAdventuresRequest({ ...defaultProfile, triggers: [] }, { extraTrigger: "Not sure" });
    expect(req.triggers).toEqual([]);
  });
  it("typed text is dropped", () => {
    const out = triggerTags(["Stress", "My boss made me mad"]);
    expect(out).toContain("Stress");
    expect(out).not.toContain("My boss made me mad");
  });
  it("Crowd and Social pressure are distinct", () => {
    expect(triggerTags(["Crowd", "Social pressure"])).toEqual(["Crowd", "Social pressure"]);
  });
});

describe("empty trigger arrays are safe", () => {
  const p = { ...defaultProfile, triggers: [] };
  it("whyTags, ranking and payload building", () => {
    expect(whyTags(p).length).toBeGreaterThan(0);
    expect(whyTags(p).some((t) => t.kind === "trigger")).toBe(false);
    expect(rankedFor(p).length).toBeGreaterThan(0);
    expect(triggerTags([])).toEqual([]);
    expect(buildAdventuresRequest(p).triggers).toEqual([]);
  });
});

describe("/triggers page privacy", () => {
  const src = readFileSync("src/routes/triggers.tsx", "utf8");
  it("tiles never save, call AI, or fetch", () => {
    expect(src).not.toMatch(/saveProfile|markLiked|fetch\(|functions|useServerFn/);
  });
  it("search params only carry category keys, never trigger names", () => {
    const searches = [...src.matchAll(/search=\{\{([^}]*)\}\}/g)].map((m) => m[1] ?? "");
    for (const s of searches.filter((s) => s.includes("k:"))) {
      expect(s).toMatch(/^\s*k: "(quiet|social|creative|outside)"\s*$/);
    }
    for (const s of searches) {
      for (const t of [...BUILTIN_TRIGGERS, "Lonely", "Celebrating"]) expect(s).not.toContain(t);
    }
  });
});

describe("/moment trigger choices", () => {
  const src = readFileSync("src/routes/moment.tsx", "utf8");
  const values = [...src.slice(src.indexOf("const triggers"), src.indexOf("const tones")).matchAll(/value: "([^"]+)"/g)].map((m) => m[1] ?? "");
  it("keeps 'Not sure' and every other choice is a valid AI tag", () => {
    expect(values).toContain("Not sure");
    for (const v of values.filter((v) => v !== "Not sure")) expect(triggerTags([v])).toEqual([v]);
  });
});
