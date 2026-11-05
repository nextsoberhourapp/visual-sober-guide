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

import mocktails from "@/assets/mocktails.jpg";
import p_shirley_temple from "@/assets/drinks/shirley-temple.jpg";
import p_arnold_palmer from "@/assets/drinks/arnold-palmer.jpg";
import p_cranberry_orange_fizz from "@/assets/drinks/cranberry-orange-fizz.jpg";
import p_cucumber_mint_cooler from "@/assets/drinks/cucumber-mint-cooler.jpg";
import p_rosemary_ginger from "@/assets/drinks/rosemary-ginger.jpg";
import p_pineapple_ginger from "@/assets/drinks/pineapple-ginger.jpg";
import p_grapefruit_rosemary from "@/assets/drinks/grapefruit-rosemary.jpg";
import p_mint_lime_soda from "@/assets/drinks/mint-lime-soda.jpg";
import p_berry_basil_fizz from "@/assets/drinks/berry-basil-fizz.jpg";
import p_iced_tea from "@/assets/drinks/iced-tea.jpg";
import p_lemonade from "@/assets/drinks/lemonade.jpg";
import p_sparkling_citrus from "@/assets/drinks/sparkling-citrus.jpg";
import p_cranberry_soda from "@/assets/drinks/cranberry-soda.jpg";
import p_pineapple_soda from "@/assets/drinks/pineapple-soda.jpg";
import p_coffee from "@/assets/drinks/coffee.jpg";
import p_tea from "@/assets/drinks/tea.jpg";
import p_fresh_juice from "@/assets/drinks/fresh-juice.jpg";
const photo: Record<string, string> = {"shirley-temple": p_shirley_temple, "arnold-palmer": p_arnold_palmer, "cranberry-orange-fizz": p_cranberry_orange_fizz, "cucumber-mint-cooler": p_cucumber_mint_cooler, "rosemary-ginger": p_rosemary_ginger, "pineapple-ginger": p_pineapple_ginger, "grapefruit-rosemary": p_grapefruit_rosemary, "mint-lime-soda": p_mint_lime_soda, "berry-basil-fizz": p_berry_basil_fizz, "iced-tea": p_iced_tea, "lemonade": p_lemonade, "sparkling-citrus": p_sparkling_citrus, "cranberry-soda": p_cranberry_soda, "pineapple-soda": p_pineapple_soda, "coffee": p_coffee, "tea": p_tea, "fresh-juice": p_fresh_juice};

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
    const d = loadFavoriteDrinks()[0]!;
    expect(d.image).toBe(photo["arnold-palmer"]);
  });

  it("old Rosemary ginger favorite shows the new photo and sparkling ginger soda wording", () => {
    seed([{
      id: "rosemary-ginger", name: "Rosemary ginger",
      build: "Rosemary + alcohol-free ginger beer + lime",
      server: "Alcohol-free ginger beer with lime and a fresh rosemary sprig. No alcohol, please.",
      drinkLike: true, img: "hero",
    }]);
    const d = loadFavoriteDrinks()[0]!;
    expect(d.image).toBe(photo["rosemary-ginger"]);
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
    const d = loadFavoriteDrinks()[0]!;
    expect(d.build).toBe(custom.build);
    expect(d.server).toBe(custom.server);
    expect(d.image).toBe(mocktails);
    expect(isFavoriteDrink(buildDrink("Orange", "Mint", "No sweetener"), [d])).toBe(true);
  });

  it("unknown legacy entries load safely and broken data returns empty", () => {
    seed([{ id: "retired-drink", name: "Old", build: "b", server: "s", drinkLike: false, img: "nope" }]);
    const d = loadFavoriteDrinks()[0]!;
    expect(d.name).toBe("Old");
    expect(d.image).toBe(mocktails);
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
    expect(after[0]!.image).toBe(photo["shirley-temple"]);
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
    for (const d of all) expect(d.image, d.id).toBe(photo[expected[d.id]!]);
  });

  it("no ginger beer wording remains; ginger ale is kept", () => {
    const text = JSON.stringify([drinks, simpleDrinks, bases, finishes]);
    expect(text).not.toMatch(/ginger beer/i);
    expect(bases).toContain("Alcohol-free sparkling ginger soda");
    expect(finishes).toContain("Alcohol-free sparkling ginger soda");
    expect(bases).toContain("Ginger ale");
  });
});
