import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { drinks, simpleDrinks, visibleDrinkFavorites, toggleFavoriteDrink, loadFavoriteDrinks } from "@/lib/drinks";
import { categoryLabels } from "@/lib/profile";

const src = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

describe("Hot cocoa discoverability", () => {
  beforeEach(() => {
    const m = new Map<string, string>();
    vi.stubGlobal("window", { localStorage: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => m.set(k, v) } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("drink heading reads 'Something to sip' in both places; category stays 'drink'", () => {
    expect(categoryLabels["drink"]).toBe("Something to sip");
    expect(src("src/routes/hour.tsx")).toContain('title: "Something to sip"');
    expect(src("src/routes/hour.tsx")).toContain('search: { k: "drink" }');
    expect(src("src/lib/profile.ts")).not.toContain("Cold, fizzy, fast");
    expect(src("src/routes/hour.tsx")).not.toContain("Cold, fizzy, fast");
  });

  it("Hot cocoa is in both menus exactly once with the same id and photo", () => {
    const a = drinks.filter((d) => d.id === "hot-cocoa");
    const b = simpleDrinks.filter((d) => d.id === "hot-cocoa");
    expect(a).toHaveLength(1);
    expect(b).toHaveLength(1);
    expect(a[0]).toBe(b[0]);
    expect(a[0]?.image).toMatch(/hot-cocoa\.png$/);
    expect(a[0]?.drinkLike).toBe(false);
    expect(simpleDrinks.findIndex((d) => d.id === "hot-cocoa")).toBe(simpleDrinks.findIndex((d) => d.id === "tea") + 1);
    expect(drinks[drinks.length - 1]?.id).toBe("hot-cocoa");
  });

  it("existing drink ids are unchanged", () => {
    expect(drinks.map((d) => d.id).filter((id) => id !== "hot-cocoa")).toEqual([
      "shirley", "arnold", "cran-orange", "cucumber-mint", "rosemary-ginger",
      "pineapple-ginger", "grapefruit-rosemary", "mint-lime", "berry-basil",
    ]);
  });

  it("a saved Hot cocoa favorite shows once in both modes", () => {
    const cocoa = simpleDrinks.find((d) => d.id === "hot-cocoa")!;
    toggleFavoriteDrink(cocoa);
    const favs = loadFavoriteDrinks();
    expect(favs.filter((f) => f.id === "hot-cocoa")).toHaveLength(1);
    expect(visibleDrinkFavorites(favs, false).map((f) => f.id)).toEqual(["hot-cocoa"]);
    expect(visibleDrinkFavorites(favs, true).map((f) => f.id)).toEqual(["hot-cocoa"]);
  });
});
