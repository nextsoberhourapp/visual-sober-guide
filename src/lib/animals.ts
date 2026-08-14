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
