import mocktails from "@/assets/mocktails.jpg";
import hero from "@/assets/hero.jpg";
import activities from "@/assets/activities.jpg";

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

export const drinks: Drink[] = [
  {
    id: "shirley",
    name: "Shirley Temple",
    build: "Ginger ale or lemon-lime soda + grenadine + lime",
    server:
      "Ginger ale or lemon-lime soda + a splash of grenadine + fresh lime. No alcohol, please.",
    image: mocktails,
    drinkLike: true,
  },
  {
    id: "arnold",
    name: "Arnold Palmer",
    build: "Half iced tea + half lemonade",
    server: "Half iced tea, half lemonade, over ice. No alcohol, please.",
    image: hero,
    drinkLike: false,
  },
  {
    id: "cran-orange",
    name: "Cranberry orange fizz",
    build: "Cranberry juice + orange juice + club soda",
    server:
      "Cranberry juice + orange juice + fresh lime + club soda. No alcohol, please.",
    image: mocktails,
    drinkLike: true,
  },
  {
    id: "cucumber-mint",
    name: "Cucumber mint cooler",
    build: "Cucumber + mint + lime + club soda",
    server:
      "Cucumber, fresh mint, lime and club soda over ice. No alcohol, please.",
    image: activities,
    drinkLike: false,
  },
  {
    id: "rosemary-ginger",
    name: "Rosemary ginger",
    build: "Rosemary + alcohol-free ginger beer + lime",
    server:
      "Alcohol-free ginger beer with lime and a fresh rosemary sprig. No alcohol, please.",
    image: hero,
    drinkLike: true,
  },
  {
    id: "pineapple-ginger",
    name: "Pineapple ginger",
    build: "Pineapple + alcohol-free ginger beer + lime",
    server:
      "Pineapple juice, alcohol-free ginger beer and lime over ice. No alcohol, please.",
    image: mocktails,
    drinkLike: true,
  },
  {
    id: "grapefruit-rosemary",
    name: "Grapefruit rosemary",
    build: "Grapefruit + rosemary + club soda",
    server:
      "Grapefruit juice, club soda and a fresh rosemary sprig. No alcohol, please.",
    image: activities,
    drinkLike: true,
  },
  {
    id: "mint-lime",
    name: "Mint lime soda",
    build: "Mint + lime + club soda",
    server: "Fresh mint, lime and club soda over ice. No alcohol, please.",
    image: hero,
    drinkLike: false,
  },
  {
    id: "berry-basil",
    name: "Berry basil fizz",
    build: "Berry juice + basil + lime + club soda",
    server:
      "Berry juice, fresh basil, lime and club soda. No alcohol, please.",
    image: mocktails,
    drinkLike: true,
  },
];

/** Simple, non drink-like options for people triggered by cocktail lookalikes. */
export const simpleDrinks: Drink[] = [
  {
    id: "iced-tea",
    name: "Iced tea",
    build: "Fresh brewed, over ice",
    server: "Iced tea, no alcohol, please.",
    image: hero,
    drinkLike: false,
  },
  {
    id: "lemonade",
    name: "Lemonade",
    build: "Cold, sharp, simple",
    server: "Lemonade over ice, no alcohol, please.",
    image: mocktails,
    drinkLike: false,
  },
  {
    id: "sparkling-citrus",
    name: "Sparkling water + citrus",
    build: "Club soda + lemon or lime",
    server: "Sparkling water with lemon and lime. No alcohol, please.",
    image: activities,
    drinkLike: false,
  },
  {
    id: "cran-soda",
    name: "Cranberry + soda",
    build: "Cranberry juice + club soda",
    server: "Cranberry juice topped with club soda. No alcohol, please.",
    image: mocktails,
    drinkLike: false,
  },
  {
    id: "pineapple-soda",
    name: "Pineapple + soda",
    build: "Pineapple juice + club soda",
    server: "Pineapple juice topped with club soda. No alcohol, please.",
    image: hero,
    drinkLike: false,
  },
  {
    id: "coffee",
    name: "Coffee",
    build: "Hot or iced",
    server: "A coffee, please.",
    image: activities,
    drinkLike: false,
  },
  {
    id: "tea",
    name: "Tea",
    build: "Hot, slow sips",
    server: "A hot tea, please.",
    image: hero,
    drinkLike: false,
  },
  {
    id: "fresh-juice",
    name: "Fresh juice",
    build: "Whatever they squeeze today",
    server: "A fresh juice, no alcohol, please.",
    image: mocktails,
    drinkLike: false,
  },
];

export const bases = [
  "Cranberry",
  "Orange",
  "Pineapple",
  "Grapefruit",
  "Lemonade",
  "Iced tea",
  "Ginger ale",
  "Alcohol-free ginger beer",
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
  "Alcohol-free ginger beer",
  "Extra citrus",
  "Small amount of grenadine",
  "Simple syrup",
  "No sweetener",
] as const;

export function buildDrink(base: string, fresh: string, finish: string): Drink {
  const parts = [base, fresh, finish === "No sweetener" ? "" : finish].filter(
    Boolean,
  );
  const aroma =
    fresh === "Rosemary"
      ? " Add or gently clap a fresh rosemary sprig to release the aroma."
      : fresh === "Mint" || fresh === "Basil"
        ? ` Add a fresh ${fresh.toLowerCase()} sprig on top for aroma.`
        : "";
  return {
    id: "custom",
    name: `${base} + ${fresh.toLowerCase()}`,
    build: parts.join(" + ") + " over ice",
    server: `${parts.join(" + ")} over ice. No alcohol, please.`,
    image: mocktails,
    drinkLike: false,
  } as Drink & { aroma?: string } as Drink & { aroma?: string } extends never
    ? Drink
    : Drink & { aroma?: string } as Drink;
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
