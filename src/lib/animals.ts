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

/** Lowercase and strip accents so "café" matches "cafe" with plain word boundaries. */
export function normalizeTitle(t: string): string {
  return t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}

/** Ordered: more specific meanings first. Run on normalizeTitle() output. */
const KEYWORD_QUERIES: [(t: string) => boolean, string][] = [
  [(t) => /\b(shelter|rescue|adopt|adoption)\b/.test(t), "animal shelter"],
  [(t) => /\bdog\s+park\b/.test(t), "dog park"],
  [(t) => /\bcats?\b/.test(t) && /\bcafe\b/.test(t), "cat cafe"],
  [(t) => /\bpet\s+(store|shop)\b/.test(t), "pet store"],
  [(t) => /\baquarium\b/.test(t), "aquarium"],
  [(t) => /\bzoo\b/.test(t), "zoo"],
  [(t) => /\bbirds?\b/.test(t), "bird sanctuary"],
  [(t) => /\b(horses?|stables?)\b/.test(t), "horse stable"],
  [(t) => /\bwildlife\b/.test(t), "wildlife center"],
  [(t) => /\b(farm|sanctuary)\b/.test(t), "farm animal sanctuary"],
  [(t) => /\b(trail|hike|hiking|walk)\b/.test(t), "nature trail"],
  [(t) => /\b(cafe|coffee)\b/.test(t), "pet friendly cafe"],
  [(t) => /\b(grooming|groomer)\b/.test(t), "pet grooming"],
  [(t) => /\b(bakery|treats)\b/.test(t), "pet bakery"],
  [(t) => /\bpark\b/.test(t), "dog friendly park"],
];

/** Safe Maps search for an "out" card; null for home. Never returns the card's own text. */
export function destinationQueryFor(
  card: { id: string; title: string; where: "home" | "out" },
  prefs: AnimalPrefs,
): string | null {
  if (card.where !== "out") return null;
  const fixed = BUILTIN_DESTINATION_QUERY[card.id];
  const hit = fixed ?? KEYWORD_QUERIES.find(([m]) => m(normalizeTitle(card.title)))?.[1];
  const q = hit ?? nearbyQueries(prefs)[0]!;
  return ANIMAL_PLACE_QUERIES.includes(q) ? q : "animal shelter";
}

/** START HERE text shown for every AI-generated outing idea, replacing the AI's own step. */
export const AI_OUT_START_STEP =
  "Pick your destination or route first. Need a place? Tap FIND ONE NEAR ME below.";

/** Display step for an AI Animals idea: fixed handoff text when out, the AI step when home. */
export function aiDisplayStep(where: "home" | "out", firstStep?: string): string | undefined {
  return where === "out" ? AI_OUT_START_STEP : firstStep;
}
