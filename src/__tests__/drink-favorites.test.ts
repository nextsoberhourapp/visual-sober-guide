import { beforeEach, describe, expect, it } from "vitest";
import {
  buildDrink,
  drinks,
  simpleDrinks,
  loadFavoriteDrinks,
  toggleFavoriteDrink,
  isFavoriteDrink,
  bases,
  finishes,
} from "@/lib/drinks";

const FAV_KEY = "nsh.drinkFavorites";
let store: Map<string, string>;

beforeEach(() => {
  store = new Map();
  (globalThis as unknown as { window: unknown }).window = {
    localStorage: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    },
  };
});

const seed = (list: unknown[]) => store.set(FAV_KEY, JSON.stringify(list));
const byId = (id: string) => [...drinks, ...simpleDrinks].find((d) => d.id === id)!;

describe("saved drink favorites", () => {
  it("old Arnold Palmer favorite shows the new Arnold Palmer photo", () => {
    seed([{ id: "arnold", name: "Arnold Palmer", build: "x", server: "x", drinkLike: false, img: "hero" }]);
    const [d] = loadFavoriteDrinks();
    expect(d.image).toMatch(/arnold-palmer/);
  });

  it("old Rosemary ginger favorite shows the new photo and sparkling ginger soda wording", () => {
    seed([{
      id: "rosemary-ginger", name: "Rosemary ginger",
      build: "Rosemary + alcohol-free ginger beer + lime",
      server: "Alcohol-free ginger beer with lime and a fresh rosemary sprig. No alcohol, please.",
      drinkLike: true, img: "hero",
    }]);
    const [d] = loadFavoriteDrinks();
    expect(d.image).toMatch(/rosemary-ginger/);
    expect(d.build).toContain("sparkling ginger soda");
    expect(d.server).toContain("sparkling ginger soda");
    expect(`${d.build} ${d.server}`).not.toMatch(/ginger beer/i);
  });

  it("saved Simple Drinks stay favorites", () => {
    seed([
      { id: "iced-tea", name: "Iced tea", build: "", server: "", drinkLike: false, img: "hero" },
      { id: "coffee", name: "Coffee", build: "", server: "", drinkLike: false, img: "activities" },
    ]);
    const favs = loadFavoriteDrinks();
    expect(isFavoriteDrink(byId("iced-tea"), favs)).toBe(true);
    expect(isFavoriteDrink(byId("coffee"), favs)).toBe(true);
  });

  it("custom drinks keep their own recipe, fallback photo and favorite status", () => {
    const custom = { id: "custom:orange + mint over ice", name: "Orange + mint", build: "Orange + Mint over ice", server: "Orange + Mint over ice. No alcohol, please.", drinkLike: false, img: "mocktails" };
    seed([custom]);
    const [d] = loadFavoriteDrinks();
    expect(d.build).toBe(custom.build);
    expect(d.server).toBe(custom.server);
    expect(d.image).toMatch(/mocktails/);
    expect(isFavoriteDrink(buildDrink("Orange", "Mint", "No sweetener"), [d])).toBe(true);
  });

  it("unknown legacy entries load safely and broken data returns empty", () => {
    seed([{ id: "retired-drink", name: "Old", build: "b", server: "s", drinkLike: false, img: "nope" }]);
    const [d] = loadFavoriteDrinks();
    expect(d.name).toBe("Old");
    expect(d.image).toMatch(/mocktails/);
    store.set(FAV_KEY, "{not json");
    expect(loadFavoriteDrinks()).toEqual([]);
  });

  it("add, remove and reload keep working and keep order", () => {
    toggleFavoriteDrink(byId("tea"));
    toggleFavoriteDrink(byId("shirley"));
    expect(loadFavoriteDrinks().map((d) => d.id)).toEqual(["shirley", "tea"]);
    toggleFavoriteDrink(byId("tea"));
    const after = loadFavoriteDrinks();
    expect(after.map((d) => d.id)).toEqual(["shirley"]);
    expect(after[0].image).toMatch(/shirley-temple/);
  });
});

describe("drink photos and wording", () => {
  const expected: Record<string, string> = {
    shirley: "shirley-temple", arnold: "arnold-palmer", "cran-orange": "cranberry-orange-fizz",
    "cucumber-mint": "cucumber-mint-cooler", "rosemary-ginger": "rosemary-ginger",
    "pineapple-ginger": "pineapple-ginger", "grapefruit-rosemary": "grapefruit-rosemary",
    "mint-lime": "mint-lime-soda", "berry-basil": "berry-basil-fizz", "iced-tea": "iced-tea",
    lemonade: "lemonade", "sparkling-citrus": "sparkling-citrus", "cran-soda": "cranberry-soda",
    "pineapple-soda": "pineapple-soda", coffee: "coffee", tea: "tea", "fresh-juice": "fresh-juice",
  };

  it("all 17 built-in drinks use their assigned photo", () => {
    const all = [...drinks, ...simpleDrinks];
    expect(all).toHaveLength(17);
    for (const d of all) expect(d.image, d.id).toMatch(new RegExp(`drinks/${expected[d.id]}\\.jpg`));
  });

  it("no ginger beer wording remains; ginger ale is kept", () => {
    const text = JSON.stringify([drinks, simpleDrinks, bases, finishes]);
    expect(text).not.toMatch(/ginger beer/i);
    expect(bases).toContain("Alcohol-free sparkling ginger soda");
    expect(finishes).toContain("Alcohol-free sparkling ginger soda");
    expect(bases).toContain("Ginger ale");
  });
});
