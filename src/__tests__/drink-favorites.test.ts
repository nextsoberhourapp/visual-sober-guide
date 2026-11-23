import { CALM_CARD } from "@/lib/calm-card";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  bases,
  buildDrink,
  drinkKey,
  drinks,
  finishes,
  isFavoriteDrink,
  loadFavoriteDrinks,
  simpleDrinks,
  toggleFavoriteDrink,
  visibleDrinkFavorites,
  hourSearchForDrink,
} from "@/lib/drinks";
import image0 from "@/assets/drinks/shirley-temple.jpg";
import image1 from "@/assets/drinks/arnold-palmer.jpg";
import image2 from "@/assets/drinks/cranberry-orange-fizz.jpg";
import image3 from "@/assets/drinks/cucumber-mint-cooler.jpg";
import image4 from "@/assets/drinks/rosemary-ginger.jpg";
import image5 from "@/assets/drinks/pineapple-ginger.jpg";
import image6 from "@/assets/drinks/grapefruit-rosemary.jpg";
import image7 from "@/assets/drinks/mint-lime-soda.jpg";
import image8 from "@/assets/drinks/berry-basil-fizz.jpg";
import image9 from "@/assets/drinks/iced-tea.jpg";
import image10 from "@/assets/drinks/lemonade.jpg";
import image11 from "@/assets/drinks/sparkling-citrus.jpg";
import image12 from "@/assets/drinks/cranberry-soda.jpg";
import image13 from "@/assets/drinks/pineapple-soda.jpg";
import image14 from "@/assets/drinks/coffee.jpg";
import image15 from "@/assets/drinks/tea.jpg";
import image16 from "@/assets/drinks/fresh-juice.jpg";
import mocktails from "@/assets/mocktails.jpg";

type Store = { getItem(key: string): string | null; setItem(key: string, value: string): void };
let memory: Map<string, string>;
let storage: Store;

beforeEach(() => {
  memory = new Map();
  storage = {
    getItem(key) { return memory.get(key) ?? null; },
    setItem(key, value) { memory.set(key, value); },
  };
  vi.stubGlobal("window", { localStorage: storage });
});
afterEach(() => vi.unstubAllGlobals());

const saved = (entries: unknown[]) => storage.setItem("nsh.drinkFavorites", JSON.stringify(entries));
const legacy = (id: string, img: string, build = "Original recipe") => ({
  id,
  img,
  name: "Old title",
  build,
  server: "Old directions",
  drinkLike: false,
});

describe("17 drink images", () => {
  it("each builtin drink has the approved dedicated image", () => {
    const expected: Record<string, string> = {
      "shirley": image0,
      "arnold": image1,
      "cran-orange": image2,
      "cucumber-mint": image3,
      "rosemary-ginger": image4,
      "pineapple-ginger": image5,
      "grapefruit-rosemary": image6,
      "mint-lime": image7,
      "berry-basil": image8,
      "iced-tea": image9,
      "lemonade": image10,
      "sparkling-citrus": image11,
      "cran-soda": image12,
      "pineapple-soda": image13,
      "coffee": image14,
      "tea": image15,
      "fresh-juice": image16,
    };
    // Hot cocoa (approved CDN photo) is shared by both menus; checked in hot-cocoa.test.ts.
    const all = [...drinks, ...simpleDrinks].filter((d) => d.id !== "hot-cocoa");
    expect(all).toHaveLength(17);
    expect(all.map((d) => d.id).sort()).toEqual(Object.keys(expected).sort());
    for (const d of all) {
      expect(d.image).toBe(expected[d.id]!);
    }
  });

  it("uses sparkling ginger soda in both recipes and both custom options", () => {
    for (const id of ["rosemary-ginger", "pineapple-ginger"]) {
      const d = drinks.find((x) => x.id === id)!;
      expect(d.build).toContain("sparkling ginger soda");
      expect(d.server.toLowerCase()).toContain("sparkling ginger soda");
      expect(d.build).not.toMatch(/ginger beer/i);
      expect(d.server).not.toMatch(/ginger beer/i);
    }
    expect(bases).toContain("Sparkling ginger soda");
    expect(finishes).toContain("Sparkling ginger soda");
    expect(bases).toContain("Ginger ale");
    expect(finishes).toContain("Ginger ale");
  });
});

describe("saved drink compatibility", () => {
  it("replaces legacy Arnold Palmer image and wording without rewriting storage", () => {
    saved([legacy("arnold", "hero")]);
    const before = storage.getItem("nsh.drinkFavorites");
    const [d] = loadFavoriteDrinks();
    expect(d).toEqual(drinks.find((x) => x.id === "arnold"));
    expect(storage.getItem("nsh.drinkFavorites")).toBe(before);
    expect(isFavoriteDrink(drinks.find((x) => x.id === "arnold")!, [d!])).toBe(true);
  });

  it("resolves old Rosemary ginger to current image and wording", () => {
    saved([legacy("rosemary-ginger", "hero", "Rosemary + alcohol-free ginger beer + lime")]);
    const [d] = loadFavoriteDrinks();
    expect(d).toEqual(drinks.find((x) => x.id === "rosemary-ginger"));
    expect(d!.build).not.toMatch(/ginger beer/);
    expect(d!.server.toLowerCase()).toContain("sparkling ginger soda");
  });

  it("keeps Simple Drinks as favorites, in saved order", () => {
    saved([legacy("coffee", "activities"), legacy("iced-tea", "hero")]);
    const list = loadFavoriteDrinks();
    expect(list.map((d) => d.id)).toEqual(["coffee", "iced-tea"]);
    expect(list[0]!.image).toBe(simpleDrinks.find((x) => x.id === "coffee")!.image);
    expect(list[1]!.image).toBe(simpleDrinks.find((x) => x.id === "iced-tea")!.image);
  });

  it("keeps an unrelated custom favorite's full saved recipe, status, and old photo", () => {
    const custom = buildDrink("Cranberry", "Mint", "Club soda");
    const favorite = { ...custom, id: drinkKey(custom), img: "activities" };
    saved([favorite]);
    const [loaded] = loadFavoriteDrinks();
    expect(loaded!.id).toBe(favorite.id);
    expect(loaded!.build).toBe(custom.build);
    expect(loaded!.server).toBe(custom.server);
    expect(isFavoriteDrink(custom, [loaded!])).toBe(true);
  });

  it("shows updated wording for a historical custom ginger drink, preserving storage", () => {
    const old = buildDrink("Cranberry", "Mint", "Club soda");
    const oldRecipe = "Alcohol-free ginger beer + mint + Club soda over ice";
    const oldId = `custom:${oldRecipe.toLowerCase()}`;
    saved([{ ...old, id: oldId, name: "Alcohol-free ginger beer + mint", build: oldRecipe, server: "Alcohol-free ginger beer, please.", img: "mocktails" }]);
    const before = storage.getItem("nsh.drinkFavorites");
    const [loaded] = loadFavoriteDrinks();
    expect(loaded!.id).toBe(oldId);
    expect(loaded!.build).toContain("Sparkling ginger soda");
    expect(loaded!.name).not.toMatch(/ginger beer/i);
    expect(loaded!.server).not.toMatch(/ginger beer/i);
    expect(storage.getItem("nsh.drinkFavorites")).toBe(before);
    const renewed = buildDrink("Sparkling ginger soda", "Mint", "Club soda");
    expect(isFavoriteDrink(renewed, [loaded!])).toBe(true);
  });

  it("prevents duplicate historical ginger favorites and allows removal", () => {
    const updated = buildDrink("Sparkling ginger soda", "Mint", "Club soda");
    const oldBuild = updated.build.replace("Sparkling ginger soda", "Alcohol-free ginger beer");
    const oldId = `custom:${oldBuild.toLowerCase()}`;
    saved([{ ...updated, id: oldId, build: oldBuild, server: "Alcohol-free ginger beer. No alcohol, please.", img: "mocktails" }]);
    expect(loadFavoriteDrinks()).toHaveLength(1);
    expect(isFavoriteDrink(updated, loadFavoriteDrinks())).toBe(true);
    expect(toggleFavoriteDrink(updated)).toHaveLength(0);
    expect(loadFavoriteDrinks()).toHaveLength(0);
    expect(toggleFavoriteDrink(updated)).toHaveLength(1);
    expect(loadFavoriteDrinks()).toHaveLength(1);
    expect(isFavoriteDrink(updated, loadFavoriteDrinks())).toBe(true);
  });

  it("does not change unknown legacy entries and handles corrupt saved data", () => {
    saved([legacy("unknown-old-drink", "missing-photo")]);
    const [item] = loadFavoriteDrinks();
    expect(item!.id).toBe("unknown-old-drink");
    expect(item!.name).toBe("Old title");
    expect(typeof item!.image).toBe("string");
    storage.setItem("nsh.drinkFavorites", "{broken");
    expect(loadFavoriteDrinks()).toEqual([]);
  });

  it("can add, remove and reload regular favorites", () => {
    const arnold = drinks.find((x) => x.id === "arnold")!;
    expect(toggleFavoriteDrink(arnold)).toHaveLength(1);
    expect(loadFavoriteDrinks()[0]!.image).toBe(arnold.image);
    expect(toggleFavoriteDrink(arnold)).toHaveLength(0);
    expect(loadFavoriteDrinks()).toEqual([]);
  });
});

describe("drink-to-hour navigation", () => {
  it("passes the selected catalog drink into the timer", () => {
    const selected = drinks.find((drink) => drink.id === "berry-basil")!;
    const highlighted = drinks.find((drink) => drink.id === "shirley")!;
    expect(selected.name).not.toBe(highlighted.name);
    expect(hourSearchForDrink(selected, 15)).toEqual({ m: 15, a: selected.name });
  });

  it("passes a custom recipe without substituting a menu drink", () => {
    const custom = buildDrink("Cranberry", "Basil", "Club soda");
    expect(hourSearchForDrink(custom, 20)).toEqual({ m: 20, a: "Cranberry + basil" });
  });

  it("passes the loaded saved drink rather than the currently highlighted drink", () => {
    saved([legacy("arnold", "hero")]);
    const [favorite] = loadFavoriteDrinks();
    expect(hourSearchForDrink(favorite!, 10)).toEqual({ m: 10, a: "Arnold Palmer" });
  });
});

describe("trigger-safe favorites visibility", () => {
  it("hides cocktail-style and custom favorites without deleting them", () => {
    const simple = simpleDrinks.find((drink) => drink.id === "coffee")!;
    const cocktail = drinks.find((drink) => drink.id === "shirley")!;
    const custom = buildDrink("Pineapple", "Mint", "Club soda");
    toggleFavoriteDrink(simple);
    toggleFavoriteDrink(cocktail);
    toggleFavoriteDrink(custom);
    const original = storage.getItem("nsh.drinkFavorites");
    const all = loadFavoriteDrinks();
    expect(all).toHaveLength(3);
    expect(visibleDrinkFavorites(all, true).map((drink) => drink.id)).toEqual(["coffee"]);
    expect(storage.getItem("nsh.drinkFavorites")).toBe(original);
    expect(visibleDrinkFavorites(loadFavoriteDrinks(), false)).toHaveLength(3);
  });

  it("never exposes an unknown legacy favorite while simple-only mode is enabled", () => {
    saved([legacy("unknown-old-drink", "hero"), legacy("iced-tea", "activities")]);
    const original = loadFavoriteDrinks();
    expect(visibleDrinkFavorites(original, true).map((drink) => drink.id)).toEqual(["iced-tea"]);
    expect(visibleDrinkFavorites(original, false)).toEqual(original);
  });

  it("does not mutate the input favorites array", () => {
    const list = [drinks[0]!, simpleDrinks[0]!];
    const copy = list.slice();
    expect(visibleDrinkFavorites(list, true)).toEqual([simpleDrinks[0]!]);
    expect(list).toEqual(copy);
  });
});

/* Coverage carried over from main's version of this file (Lovable, Nov 5). */
describe("saved drink favorites (from main)", () => {
  const byId = (id: string) => [...drinks, ...simpleDrinks].find((d) => d.id === id)!;

  it("old Arnold Palmer favorite shows the new Arnold Palmer photo", () => {
    saved([{ id: "arnold", name: "Arnold Palmer", build: "x", server: "x", drinkLike: false, img: "hero" }]);
    expect(loadFavoriteDrinks()[0]!.image).toBe(image1);
  });

  it("old Rosemary ginger favorite shows the new photo and sparkling ginger soda wording", () => {
    saved([{
      id: "rosemary-ginger", name: "Rosemary ginger",
      build: "Rosemary + alcohol-free ginger beer + lime",
      server: "Alcohol-free ginger beer with lime and a fresh rosemary sprig. No alcohol, please.",
      drinkLike: true, img: "hero",
    }]);
    const d = loadFavoriteDrinks()[0]!;
    expect(d.image).toBe(image4);
    expect(d.build).toContain("sparkling ginger soda");
    expect(d.server.toLowerCase()).toContain("sparkling ginger soda");
    expect(`${d.build} ${d.server}`).not.toMatch(/ginger beer/i);
  });

  it("saved Simple Drinks stay favorites", () => {
    saved([
      { id: "iced-tea", name: "Iced tea", build: "", server: "", drinkLike: false, img: "hero" },
      { id: "coffee", name: "Coffee", build: "", server: "", drinkLike: false, img: "activities" },
    ]);
    const favs = loadFavoriteDrinks();
    expect(isFavoriteDrink(byId("iced-tea"), favs)).toBe(true);
    expect(isFavoriteDrink(byId("coffee"), favs)).toBe(true);
  });

  it("custom drinks keep their own recipe, fallback photo and favorite status", () => {
    const custom = { id: "custom:orange + mint over ice", name: "Orange + mint", build: "Orange + Mint over ice", server: "Orange + Mint over ice. No alcohol, please.", drinkLike: false, img: "mocktails" };
    saved([custom]);
    const d = loadFavoriteDrinks()[0]!;
    expect(d.build).toBe(custom.build);
    expect(d.server).toBe(custom.server);
    expect(d.image).toBe(CALM_CARD);
    expect(isFavoriteDrink(buildDrink("Orange", "Mint", "No sweetener"), [d])).toBe(true);
  });

  it("unknown legacy entries load safely and broken data returns empty", () => {
    saved([{ id: "retired-drink", name: "Old", build: "b", server: "s", drinkLike: false, img: "nope" }]);
    const d = loadFavoriteDrinks()[0]!;
    expect(d.name).toBe("Old");
    expect(d.image).toBe(CALM_CARD);
    storage.setItem("nsh.drinkFavorites", "{not json");
    expect(loadFavoriteDrinks()).toEqual([]);
  });

  it("add, remove and reload keep working and keep order", () => {
    toggleFavoriteDrink(byId("tea"));
    toggleFavoriteDrink(byId("shirley"));
    expect(loadFavoriteDrinks().map((d) => d.id)).toEqual(["shirley", "tea"]);
    toggleFavoriteDrink(byId("tea"));
    const after = loadFavoriteDrinks();
    expect(after.map((d) => d.id)).toEqual(["shirley"]);
    expect(after[0]!.image).toBe(image0);
  });

  it("no older ginger wording remains anywhere in the menu; ginger ale is kept", () => {
    const text = JSON.stringify([drinks, simpleDrinks, bases, finishes]);
    expect(text).not.toMatch(/ginger beer/i);
    expect(text).not.toMatch(/alcohol-free sparkling ginger soda/i);
    expect(bases).toContain("Sparkling ginger soda");
    expect(finishes).toContain("Sparkling ginger soda");
    expect(bases).toContain("Ginger ale");
  });
});

/*
 * Custom favorites saved by older app versions. Each older version stored a custom
 * drink with id "custom:" + its recipe in lower case (written out here, not imported).
 */
describe("custom favorites saved with either older ginger wording", () => {
  const OLDER_WORDINGS = ["Alcohol-free ginger beer", "Alcohol-free sparkling ginger soda"] as const;
  const FAV = "nsh.drinkFavorites";

  function savedByOlderVersion(base: string, fresh: string, finish: string) {
    const d = buildDrink(base, fresh, finish);
    return { ...d, id: `custom:${d.build.toLowerCase()}`, img: "mocktails" };
  }
  const storedIds = () =>
    (JSON.parse(storage.getItem(FAV)!) as { id: string }[]).map((d) => d.id);

  for (const older of OLDER_WORDINGS) {
    describe(`"${older}"`, () => {
      it("displays current wording while keeping the stored ID and storage untouched", () => {
        const old = savedByOlderVersion(older, "Mint", "Club soda");
        saved([old]);
        const before = storage.getItem(FAV);
        const [loaded] = loadFavoriteDrinks();
        expect(loaded!.id).toBe(old.id);
        expect(loaded!.name).toBe("Sparkling ginger soda + mint");
        expect(loaded!.build).toBe("Sparkling ginger soda + Mint + Club soda over ice");
        expect(loaded!.server).toBe("Sparkling ginger soda + Mint + Club soda over ice. No alcohol, please.");
        for (const text of [loaded!.name, loaded!.build, loaded!.server]) {
          expect(text).not.toMatch(/alcohol-free/i);
          expect(text).not.toMatch(/ginger beer/i);
        }
        expect(loaded!.image).toBe(CALM_CARD);
        expect(storage.getItem(FAV)).toBe(before);
      });

      it("is recognized as already saved, so rebuilding it does not create a duplicate", () => {
        saved([savedByOlderVersion(older, "Mint", "Club soda")]);
        const renewed = buildDrink("Sparkling ginger soda", "Mint", "Club soda");
        const [loaded] = loadFavoriteDrinks();
        expect(drinkKey(loaded!)).toBe(drinkKey(renewed));
        expect(isFavoriteDrink(renewed, loadFavoriteDrinks())).toBe(true);
        // Tapping the heart on the rebuilt drink removes the saved one; it never adds a second.
        expect(toggleFavoriteDrink(renewed)).toHaveLength(0);
      });

      it("matches when the older wording is the finish rather than the base", () => {
        saved([savedByOlderVersion("Cranberry", "Lime", older)]);
        const [loaded] = loadFavoriteDrinks();
        expect(loaded!.build).toBe("Cranberry + Lime + Sparkling ginger soda over ice");
        expect(isFavoriteDrink(buildDrink("Cranberry", "Lime", "Sparkling ginger soda"), [loaded!])).toBe(true);
      });

      it("can be removed, saved again and reloaded", () => {
        saved([savedByOlderVersion(older, "Mint", "Club soda")]);
        const renewed = buildDrink("Sparkling ginger soda", "Mint", "Club soda");
        toggleFavoriteDrink(renewed);
        expect(loadFavoriteDrinks()).toEqual([]);
        expect(toggleFavoriteDrink(renewed)).toHaveLength(1);
        const reloaded = loadFavoriteDrinks();
        expect(reloaded).toHaveLength(1);
        expect(reloaded[0]!.build).toBe("Sparkling ginger soda + Mint + Club soda over ice");
        expect(isFavoriteDrink(renewed, reloaded)).toBe(true);
      });
    });
  }

  it("removing one older custom favorite keeps every other selection, its stored ID and order", () => {
    const beer = savedByOlderVersion(OLDER_WORDINGS[0], "Mint", "Club soda");
    const soda = savedByOlderVersion("Cranberry", "Lime", OLDER_WORDINGS[1]);
    const tea = { id: "tea", name: "Tea", build: "", server: "", drinkLike: false, img: "hero" };
    saved([beer, tea, soda]);
    expect(storedIds()).toEqual([beer.id, "tea", soda.id]);
    toggleFavoriteDrink(buildDrink("Sparkling ginger soda", "Mint", "Club soda"));
    expect(storedIds()).toEqual(["tea", soda.id]);
    const list = loadFavoriteDrinks();
    expect(list.map((d) => d.id)).toEqual(["tea", soda.id]);
    expect(isFavoriteDrink(buildDrink("Cranberry", "Lime", "Sparkling ginger soda"), list)).toBe(true);
  });

  it("if both older versions of one recipe were saved, one tap removes both and adds nothing", () => {
    saved([
      savedByOlderVersion(OLDER_WORDINGS[0], "Mint", "Club soda"),
      savedByOlderVersion(OLDER_WORDINGS[1], "Mint", "Club soda"),
    ]);
    const renewed = buildDrink("Sparkling ginger soda", "Mint", "Club soda");
    expect(toggleFavoriteDrink(renewed)).toHaveLength(0);
    expect(loadFavoriteDrinks()).toEqual([]);
  });
});
