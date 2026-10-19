export type Pet = "dog" | "cat" | "other" | "none";
export type Place = "home" | "out" | "any";
export type Vibe = "calm" | "fun" | "social" | "active";

export type AnimalPrefs = {
  pet: Pet;
  place: Place;
  vibe: Vibe;
};

export const defaultAnimalPrefs: AnimalPrefs = {
  pet: "dog",
  place: "any",
  vibe: "calm",
};

const KEY = "nsh.animals";

export function loadAnimalPrefs(): AnimalPrefs {
  if (typeof window === "undefined") return defaultAnimalPrefs;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...defaultAnimalPrefs, ...JSON.parse(raw) } : defaultAnimalPrefs;
  } catch {
    return defaultAnimalPrefs;
  }
}

export function saveAnimalPrefs(p: AnimalPrefs) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

export const petLabels: Record<Pet, string> = {
  dog: "Dog",
  cat: "Cat",
  other: "Other pet",
  none: "No pet",
};

export const placeLabels: Record<Place, string> = {
  home: "Stay home",
  out: "Go out",
  any: "Either",
};

export const vibeLabels: Record<Vibe, string> = {
  calm: "Calm",
  fun: "Fun",
  social: "Social",
  active: "Active",
};

/** Local search query for real nearby animal places, tuned to the prefs. */
export function nearbyQueries(p: AnimalPrefs): string[] {
  const base =
    p.pet === "none"
      ? ["animal shelter", "aquarium", "zoo", "cat cafe", "wildlife center", "farm animal sanctuary", "horse stable", "bird sanctuary"]
      : ["dog park", "pet store", "dog friendly park", "pet friendly cafe", "nature trail", "pet bakery", "pet grooming", "animal shelter"];
  if (p.vibe === "social") return ["dog park", "cat cafe", "pet friendly cafe", ...base];
  if (p.vibe === "active") return ["dog park", "nature trail", "hiking trail", ...base];
  return base;
}

/** Every approved animal-place search term. Used to prove no other text reaches Maps. */
export const ANIMAL_PLACE_QUERIES: readonly string[] = [
  "animal shelter", "aquarium", "zoo", "cat cafe", "wildlife center", "farm animal sanctuary",
  "horse stable", "bird sanctuary", "dog park", "pet store", "dog friendly park",
  "pet friendly cafe", "nature trail", "pet bakery", "pet grooming", "hiking trail",
];

/** Built-in "out" ideas → fixed search. */
export const BUILTIN_DESTINATION_QUERY: Record<string, string> = {
  "dog-park": "dog park",
  "cat-cafe": "cat cafe",
  "shelter-visit": "animal shelter",
  "pet-store": "pet store",
  "trail-walk": "dog friendly park",
};

const KEYWORD_QUERIES: [RegExp, string][] = [
  [/dog\s*park/i, "dog park"],
  [/cat/i, "cat cafe"],
  [/shelter|rescue|adopt/i, "animal shelter"],
  [/pet\s*(store|shop)/i, "pet store"],
  [/aquarium/i, "aquarium"],
  [/zoo/i, "zoo"],
  [/farm|sanctuary/i, "farm animal sanctuary"],
  [/horse|stable/i, "horse stable"],
  [/bird/i, "bird sanctuary"],
  [/wildlife/i, "wildlife center"],
  [/trail|hike|walk/i, "nature trail"],
  [/caf[eé]|coffee/i, "pet friendly cafe"],
  [/groom/i, "pet grooming"],
  [/bakery|treat/i, "pet bakery"],
  [/park/i, "dog friendly park"],
];

/** Safe Maps search for an "out" card; null for home. Never returns the card's own text. */
export function destinationQueryFor(
  card: { id: string; title: string; where: "home" | "out" },
  prefs: AnimalPrefs,
): string | null {
  if (card.where !== "out") return null;
  const fixed = BUILTIN_DESTINATION_QUERY[card.id];
  const hit = fixed ?? KEYWORD_QUERIES.find(([re]) => re.test(card.title))?.[1];
  const q = hit ?? nearbyQueries(prefs)[0]!;
  return ANIMAL_PLACE_QUERIES.includes(q) ? q : "animal shelter";
}
