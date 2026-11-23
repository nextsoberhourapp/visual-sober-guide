import { CALM_CARD } from "./calm-card";
import drinkShirleyTempleImage from "@/assets/drinks/shirley-temple.jpg";
import drinkArnoldPalmerImage from "@/assets/drinks/arnold-palmer.jpg";
import drinkCranberryOrangeImage from "@/assets/drinks/cranberry-orange-fizz.jpg";
import drinkCucumberMintImage from "@/assets/drinks/cucumber-mint-cooler.jpg";
import drinkRosemaryGingerImage from "@/assets/drinks/rosemary-ginger.jpg";
import drinkPineappleGingerImage from "@/assets/drinks/pineapple-ginger.jpg";
import drinkGrapefruitRosemaryImage from "@/assets/drinks/grapefruit-rosemary.jpg";
import drinkMintLimeImage from "@/assets/drinks/mint-lime-soda.jpg";
import drinkBerryBasilImage from "@/assets/drinks/berry-basil-fizz.jpg";
import drinkIcedTeaImage from "@/assets/drinks/iced-tea.jpg";
import drinkLemonadeImage from "@/assets/drinks/lemonade.jpg";
import drinkSparklingCitrusImage from "@/assets/drinks/sparkling-citrus.jpg";
import drinkCranberrySodaImage from "@/assets/drinks/cranberry-soda.jpg";
import drinkPineappleSodaImage from "@/assets/drinks/pineapple-soda.jpg";
import drinkCoffeeImage from "@/assets/drinks/coffee.jpg";
import drinkTeaImage from "@/assets/drinks/tea.jpg";
import drinkFreshJuiceImage from "@/assets/drinks/fresh-juice.jpg";
import hotCocoaImg from "@/assets/drinks/hot-cocoa.png.asset.json";

export type Drink = {
  id: string;
  name: string;
  build: string;
  /** Short line the user can show a bartender or server. */
  server: string;
  image: string;
  /** True when it looks/feels like a traditional alcoholic drink. */
  drinkLike: boolean;
};

/** One shared entry so both menus and saved favorites use the same id. */
const hotCocoa: Drink = {
  id: "hot-cocoa",
  name: "Hot cocoa",
  build: "Any milk, slow heat",
  server: "A hot cocoa, please.",
  image: hotCocoaImg.url,
  drinkLike: false,
};

export const drinks: Drink[] = [
  {
    id: "shirley",
    name: "Shirley Temple",
    build: "Ginger ale or lemon-lime soda + grenadine + lime",
    server:
      "Ginger ale or lemon-lime soda + a splash of grenadine + fresh lime. No alcohol, please.",
    image: drinkShirleyTempleImage,
    drinkLike: true,
  },
  {
    id: "arnold",
    name: "Arnold Palmer",
    build: "Half iced tea + half lemonade",
    server: "Half iced tea, half lemonade, over ice. No alcohol, please.",
    image: drinkArnoldPalmerImage,
    drinkLike: false,
  },
  {
    id: "cran-orange",
    name: "Cranberry orange fizz",
    build: "Cranberry juice + orange juice + club soda",
    server:
      "Cranberry juice + orange juice + fresh lime + club soda. No alcohol, please.",
    image: drinkCranberryOrangeImage,
    drinkLike: true,
  },
  {
    id: "cucumber-mint",
    name: "Cucumber mint cooler",
    build: "Cucumber + mint + lime + club soda",
    server:
      "Cucumber, fresh mint, lime and club soda over ice. No alcohol, please.",
    image: drinkCucumberMintImage,
    drinkLike: false,
  },
  {
    id: "rosemary-ginger",
    name: "Rosemary ginger",
    build: "Rosemary + sparkling ginger soda + lime",
    server:
      "Sparkling ginger soda with lime and a fresh rosemary sprig. No alcohol, please.",
    image: drinkRosemaryGingerImage,
    drinkLike: true,
  },
  {
    id: "pineapple-ginger",
    name: "Pineapple ginger",
    build: "Pineapple + sparkling ginger soda + lime",
    server:
      "Pineapple juice, sparkling ginger soda and lime over ice. No alcohol, please.",
    image: drinkPineappleGingerImage,
    drinkLike: true,
  },
  {
    id: "grapefruit-rosemary",
    name: "Grapefruit rosemary",
    build: "Grapefruit + rosemary + club soda",
    server:
      "Grapefruit juice, club soda and a fresh rosemary sprig. No alcohol, please.",
    image: drinkGrapefruitRosemaryImage,
    drinkLike: true,
  },
  {
    id: "mint-lime",
    name: "Mint lime soda",
    build: "Mint + lime + club soda",
    server: "Fresh mint, lime and club soda over ice. No alcohol, please.",
    image: drinkMintLimeImage,
    drinkLike: false,
  },
  {
    id: "berry-basil",
    name: "Berry basil fizz",
    build: "Berry juice + basil + lime + club soda",
    server:
      "Berry juice, fresh basil, lime and club soda. No alcohol, please.",
    image: drinkBerryBasilImage,
    drinkLike: true,
  },
  hotCocoa,
];

/** Simple, non drink-like options for people triggered by cocktail lookalikes. */
export const simpleDrinks: Drink[] = [
  {
    id: "iced-tea",
    name: "Iced tea",
    build: "Fresh brewed, over ice",
    server: "Iced tea, no alcohol, please.",
    image: drinkIcedTeaImage,
    drinkLike: false,
  },
  {
    id: "lemonade",
    name: "Lemonade",
    build: "Cold, sharp, simple",
    server: "Lemonade over ice, no alcohol, please.",
    image: drinkLemonadeImage,
    drinkLike: false,
  },
  {
    id: "sparkling-citrus",
    name: "Sparkling water + citrus",
    build: "Club soda + lemon or lime",
    server: "Sparkling water with lemon and lime. No alcohol, please.",
    image: drinkSparklingCitrusImage,
    drinkLike: false,
  },
  {
    id: "cran-soda",
    name: "Cranberry + soda",
    build: "Cranberry juice + club soda",
    server: "Cranberry juice topped with club soda. No alcohol, please.",
    image: drinkCranberrySodaImage,
    drinkLike: false,
  },
  {
    id: "pineapple-soda",
    name: "Pineapple + soda",
    build: "Pineapple juice + club soda",
    server: "Pineapple juice topped with club soda. No alcohol, please.",
    image: drinkPineappleSodaImage,
    drinkLike: false,
  },
  {
    id: "coffee",
    name: "Coffee",
    build: "Hot or iced",
    server: "A coffee, please.",
    image: drinkCoffeeImage,
    drinkLike: false,
  },
  {
    id: "tea",
    name: "Tea",
    build: "Hot, slow sips",
    server: "A hot tea, please.",
    image: drinkTeaImage,
    drinkLike: false,
  },
  hotCocoa,
  {
    id: "fresh-juice",
    name: "Fresh juice",
    build: "Whatever they squeeze today",
    server: "A fresh juice, no alcohol, please.",
    image: drinkFreshJuiceImage,
    drinkLike: false,
  },
];

/** Only show known simple drinks when the user requests the simplified menu.
 * Never change the saved collection: hidden favorites return when mode is off.
 */
export function visibleDrinkFavorites(favorites: Drink[], simpleOnly: boolean): Drink[] {
  if (!simpleOnly) return favorites;
  const allowedIds = new Set(simpleDrinks.map((drink) => drink.id));
  return favorites.filter((drink) => allowedIds.has(drink.id));
}

/** The selected drink, not the highlighted menu item, goes into the hour timer. */
export function hourSearchForDrink(drink: Drink, minutes: number) {
  return { m: minutes, a: drink.name };
}

/** Canonical menu entries are authoritative for names, recipes and images. */
const drinkCatalog = new Map<string, Drink>(
  [...drinks, ...simpleDrinks].map((drink) => [drink.id, drink] as const),
);

export const bases = [
  "Cranberry",
  "Orange",
  "Pineapple",
  "Grapefruit",
  "Lemonade",
  "Iced tea",
  "Ginger ale",
  "Sparkling ginger soda",
  "Club soda",
] as const;

export const freshAdds = [
  "Lime",
  "Lemon",
  "Orange",
  "Cucumber",
  "Mint",
  "Rosemary",
  "Basil",
  "Ginger",
] as const;

export const finishes = [
  "Club soda",
  "Ginger ale",
  "Sparkling ginger soda",
  "Extra citrus",
  "Small amount of grenadine",
  "Simple syrup",
  "No sweetener",
] as const;

export function buildDrink(base: string, fresh: string, finish: string): Drink {
  const parts = [base, fresh, finish === "No sweetener" ? "" : finish].filter(
    Boolean,
  );
  return {
    id: "custom",
    name: `${base} + ${fresh.toLowerCase()}`,
    build: parts.join(" + ") + " over ice",
    server: `${parts.join(" + ")} over ice. No alcohol, please.`,
    image: CALM_CARD,
    drinkLike: false,
  };
}


export function buildAroma(fresh: string) {
  if (fresh === "Rosemary")
    return "Add or gently clap a fresh rosemary sprig to release the aroma.";
  if (fresh === "Mint" || fresh === "Basil")
    return `Add a fresh ${fresh.toLowerCase()} sprig on top for aroma.`;
  if (fresh === "Cucumber") return "Add a few cucumber ribbons for aroma.";
  if (fresh === "Ginger") return "Add a thin slice of fresh ginger.";
  return "Add a fresh citrus wedge for aroma.";
}

const KEY = "nsh.drinkTrigger";

export function loadDrinkTrigger(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export function saveDrinkTrigger(v: boolean) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, v ? "1" : "0");
  } catch {
    /* ignore */
  }
}

/* ---------------- Saved favorites ---------------- */

const FAV_KEY = "nsh.drinkFavorites";

// Old saved keys all resolve to the calm teal card (no unrelated or cocktail-style photo).
const imageBank: Record<string, string> = {
  mocktails: CALM_CARD,
  hero: CALM_CARD,
  activities: CALM_CARD,
};

function imageKey(src: string) {
  const found = Object.keys(imageBank).find((k) => imageBank[k] === src);
  return found ?? "mocktails";
}

type StoredDrink = Omit<Drink, "image"> & { img: string };

/**
 * Historical custom recipes contain either "alcohol-free ginger beer" or
 * "alcohol-free sparkling ginger soda". Keep their persisted IDs unchanged,
 * but treat both as the same recipe as a new "sparkling ginger soda" drink.
 */
const LEGACY_GINGER_WORDING = /alcohol-free (?:sparkling ginger soda|ginger beer)/gi;

function currentGingerWording(value: string): string {
  return value.replace(LEGACY_GINGER_WORDING, (match) =>
    match[0] === "A" ? "Sparkling ginger soda" : "sparkling ginger soda",
  );
}

function customFavoriteKey(recipe: string): string {
  return `custom:${currentGingerWording(recipe).toLowerCase()}`;
}


export function loadFavoriteDrinks(): Drink[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(FAV_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as StoredDrink[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map(({ img, ...d }) => {
      // Always display the current catalog image and copy for built-in drinks.
      const current = drinkCatalog.get(d.id);
      if (current) return current;

      // Legacy custom ginger drinks retain their stored IDs and recipes. Only
      // their displayed copy is modernized; loading never writes to storage.
      const custom = d.id === "custom" || d.id.startsWith("custom:");
      const visible = custom
        ? {
            ...d,
            name: currentGingerWording(d.name),
            build: currentGingerWording(d.build),
            server: currentGingerWording(d.server),
          }
        : d;
      return { ...visible, image: imageBank[img] ?? CALM_CARD };
    });
  } catch {
    return [];
  }
}

function persist(list: Drink[]) {
  if (typeof window === "undefined") return;
  try {
    const stored: StoredDrink[] = list.map(({ image, ...d }) => ({
      ...d,
      img: imageKey(image),
    }));
    window.localStorage.setItem(FAV_KEY, JSON.stringify(stored));
  } catch {
    /* ignore */
  }
}

/** Stable id so a rebuilt custom drink matches an already saved one. */
export function drinkKey(d: Drink) {
  if (d.id === "custom") return customFavoriteKey(d.build);
  if (d.id.startsWith("custom:")) return customFavoriteKey(d.id.slice("custom:".length));
  return d.id;
}

export function isFavoriteDrink(d: Drink, favs: Drink[]) {
  return favs.some((f) => drinkKey(f) === drinkKey(d));
}

/** Adds or removes the drink and returns the new list. */
export function toggleFavoriteDrink(d: Drink): Drink[] {
  const favs = loadFavoriteDrinks();
  const key = drinkKey(d);
  const next = favs.some((f) => drinkKey(f) === key)
    ? favs.filter((f) => drinkKey(f) !== key)
    : [{ ...d, id: key }, ...favs];
  persist(next);
  return next;
}
