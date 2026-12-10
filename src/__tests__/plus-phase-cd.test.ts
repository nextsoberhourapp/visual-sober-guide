import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { hasFreePass, freePassState } from "@/lib/free-pass";
import { ALWAYS_FREE_ROUTES, PLUS_FEATURES } from "@/lib/plus-features";
import { PLUS_PREVIEWS } from "@/lib/plus-previews";

const read = (f: string) => readFileSync(f, "utf8");

describe("Phase C: paid screens", () => {
  it.each([
    ["mocktails", "drinks"],
    ["confidence", "dating"],
    ["animals", "animals"],
    ["activities", "activities"],
    ["find-something", "pickHome"],
  ])("/%s is wrapped in PlusRoute(%s)", (route, feature) => {
    expect(read(`src/routes/${route}.tsx`)).toContain(`<PlusRoute feature="${feature}">`);
  });

  it("Faith stays free; activities is no longer always-free", () => {
    expect(ALWAYS_FREE_ROUTES).toContain("faith");
    expect(ALWAYS_FREE_ROUTES).not.toContain("activities");
    expect(PLUS_FEATURES.map((f) => f.id)).not.toContain("faith");
    expect(Object.keys(PLUS_PREVIEWS)).not.toContain("faith");
  });

  it("Plus page list order matches the founder wording", () => {
    expect(PLUS_FEATURES.map((f) => f.label)).toEqual([
      "Save and reuse your plans", "Find me something to do", "Activities / Do", "Game day",
      "Drink ideas", "Dating & confidence", "Animal lovers",
    ]);
  });

  it("free paths never import PlusRoute", () => {
    for (const r of ["hour", "triggers", "leave", "myself", "moment", "support", "faith", "companion", "win", "pick"]) {
      const f = `src/routes/${r}.tsx`;
      expect(existsSync(f)).toBe(true);
      expect(read(f)).not.toContain("PlusRoute");
    }
  });

  it("Home's Find me card opens the gated entry, never /pick directly", () => {
    const home = read("src/routes/index.tsx");
    expect(home).toContain('to="/find-something"');
    expect(home).not.toContain('to="/pick"');
    expect(read("src/routes/find-something.tsx")).not.toContain("freePass");
  });
});

describe("Phase D: scoped free passes", () => {
  it("both Blueprint My drink links carry a /mocktails pass", () => {
    expect(read("src/routes/blueprint.tsx").split('freePassState("/mocktails")').length - 1).toBe(2);
  });
  it("/pick fallback carries an /activities pass", () => {
    expect(read("src/routes/pick.tsx")).toMatch(/to="\/activities" state=\{freePassState\("\/activities"\)/);
  });
  it("/activities forwards passes only when it holds one", () => {
    const a = read("src/routes/activities.tsx");
    expect(a).toContain('...(pass ? { state: freePassState("/mocktails") } : {})');
    expect(a).toContain('...(pass ? { state: freePassState("/animals") } : {})');
  });
  it("no other file hands out free passes", () => {
    for (const r of ["gameday", "game-plan", "confidence", "index", "mocktails", "animals"]) {
      expect(read(`src/routes/${r}.tsx`)).not.toContain("freePassState");
    }
  });
  it("a pass opens its own screen; Home (no state) gets none; pass never opens another", () => {
    expect(hasFreePass("/mocktails", freePassState("/mocktails"))).toBe(true);
    expect(hasFreePass("/activities", freePassState("/activities"))).toBe(true);
    expect(hasFreePass("/mocktails", undefined)).toBe(false);
    expect(hasFreePass("/activities", { key: "home" })).toBe(false);
    expect(hasFreePass("/animals", freePassState("/activities"))).toBe(false);
    // Back/Refresh restore the serialized history entry.
    expect(hasFreePass("/mocktails", JSON.parse(JSON.stringify({ __TSR_index: 2, ...freePassState("/mocktails") })))).toBe(true);
  });
});
