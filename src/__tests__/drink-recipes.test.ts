import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bases, buildAroma, buildDrink, drinks, finishes, freshAdds, loadFavoriteDrinks, simpleDrinks, toggleFavoriteDrink } from "@/lib/drinks";

// Whole words: banning "gin" must not accidentally ban "ginger".
const banned = /\b(?:bitters|extracts?|kombucha|beer|wine|rum|brandy|liqueur|vodka|gin|whisk(?:e)?y|tequila|non[- ]alcoholic|alcohol[- ]free spirit)\b/i;
const catalog = [...new Map([...drinks, ...simpleDrinks].map(drink => [drink.id, drink])).values()];
let memory: Map<string, string>;
beforeEach(() => {
  memory = new Map();
  vi.stubGlobal("window", { localStorage: {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => memory.set(key, value),
  } });
});
afterEach(() => vi.unstubAllGlobals());

describe("alcohol-free home recipes", () => {
  it.each(catalog)("$name has ingredients without prohibited alcohol terms", drink => {
    expect(drink.ingredients?.length).toBeGreaterThan(0);
    for (const ingredient of drink.ingredients ?? []) expect(ingredient).not.toMatch(banned);
    for (const step of drink.steps ?? []) expect(step).not.toMatch(banned);
  });

  it("every fixed builder combination produces safe ingredients and steps", () => {
    for (const base of bases) for (const fresh of freshAdds) for (const finish of finishes) {
      const drink = buildDrink(base, fresh, finish);
      expect(drink.ingredients?.length).toBeGreaterThan(0);
      expect(drink.steps).toContain(buildAroma(fresh));
      for (const text of [...(drink.ingredients ?? []), ...(drink.steps ?? [])]) expect(text).not.toMatch(banned);
    }
  });

  it("custom steps use the chosen base and omit a finish when no sweetener is chosen", () => {
    const drink = buildDrink("Sparkling ginger soda", "Rosemary", "No sweetener");
    expect(drink.steps).toEqual(["Fill a glass with ice.", "Add 4 oz sparkling ginger soda.", buildAroma("Rosemary")]);
    expect(drink.ingredients).not.toContain("no sweetener");
  });

  it("simple drinks stay non-drink-like and order-only coffee and juice need no invented steps", () => {
    expect(simpleDrinks.map(drink => drink.id)).toEqual(["iced-tea", "lemonade", "sparkling-citrus", "cran-soda", "pineapple-soda", "coffee", "tea", "hot-cocoa", "fresh-juice"]);
    expect(simpleDrinks.every(drink => !drink.drinkLike)).toBe(true);
    expect(simpleDrinks.find(drink => drink.id === "coffee")?.steps).toBeUndefined();
    expect(simpleDrinks.find(drink => drink.id === "fresh-juice")?.steps).toBeUndefined();
  });

  it("legacy custom favorites without recipe fields load without changing stored data", () => {
    const old = { id: "custom:orange + mint over ice", name: "Orange + mint", build: "Orange + Mint over ice", server: "Orange + Mint over ice. No alcohol, please.", drinkLike: false, img: "mocktails" };
    const raw = JSON.stringify([old]);
    memory.set("nsh.drinkFavorites", raw);
    const loaded = loadFavoriteDrinks();
    expect(loaded).toHaveLength(1);
    expect(loaded[0]).toMatchObject({ id: old.id, name: old.name, build: old.build, server: old.server });
    expect(loaded[0]?.ingredients).toBeUndefined();
    expect(loaded[0]?.steps).toBeUndefined();
    expect(memory.get("nsh.drinkFavorites")).toBe(raw);
  });

  it("legacy builtin favorites without steps resolve to the current recipe without rewriting storage", () => {
    const raw = JSON.stringify([{ id: "shirley", name: "Shirley Temple", build: "old", server: "old", drinkLike: true, img: "hero" }]);
    memory.set("nsh.drinkFavorites", raw);
    expect(loadFavoriteDrinks()[0]).toEqual(drinks.find(drink => drink.id === "shirley"));
    expect(loadFavoriteDrinks()[0]?.steps?.length).toBeGreaterThan(0);
    expect(memory.get("nsh.drinkFavorites")).toBe(raw);
  });

  it("new custom favorites keep recipe fields after saving and reloading", () => {
    const drink = buildDrink("Cranberry", "Mint", "Club soda");
    toggleFavoriteDrink(drink);
    expect(loadFavoriteDrinks()[0]).toMatchObject({ ingredients: drink.ingredients, steps: drink.steps, build: drink.build, server: drink.server });
  });
});