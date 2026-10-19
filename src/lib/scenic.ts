/** Built-in Pick ideas that mean driving to a view. */
export const SCENIC_BUILTIN_IDS = ["sunset-drive", "sunrise-drive"] as const;

/** The only Google Maps queries used in scenic mode. Never built from card text. */
export const SCENIC_QUERIES = [
  "scenic overlook",
  "waterfront park",
  "park with a view",
  "nature preserve",
] as const;

/** A scenic drive is never offered as an immediate idea below this many minutes. */
export const MIN_SCENIC_DRIVE_MINUTES = 30;

/** Time options allowed inside scenic Nearby. */
export const SCENIC_TIME_OPTIONS = [30, 60] as const;

/** Generic timer label for a scenic drive. Never a place name. */
export const SCENIC_TIMER_LABEL = "Scenic drive";

/** Straight-line locality guards only — not driving times. */
export const SCENIC_MAX_MILES: Record<number, number> = {
  5: 1.5,
  10: 3,
  15: 5,
  20: 7,
  30: 10,
  60: 15,
};

/** Cap for a chosen time; unknown times use the closest smaller cap, never a bigger one. */
export function scenicMaxMiles(minutes: number): number {
  const keys = Object.keys(SCENIC_MAX_MILES)
    .map(Number)
    .sort((a, b) => a - b);
  let cap = SCENIC_MAX_MILES[keys[0]!]!;
  for (const k of keys) if (k <= minutes) cap = SCENIC_MAX_MILES[k]!;
  return cap;
}

const VIEW_WORDS = new Set(["view", "views", "scenic", "sunrise", "sunset"]);

function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Phrases that look like "drive" but are not a car outing to a view. */
function stripNonDrive(s: string): string {
  return ` ${s} `
    .replace(/ drive in /g, " ")
    .replace(/ test drive /g, " ")
    .replace(/ driving range /g, " ")
    .replace(/ drive the ball /g, " ");
}

/** True only for built-in scenic drives or titles with the whole word "drive" plus a view word. */
export function isScenicDrive(card: { id: string; title: string }): boolean {
  if ((SCENIC_BUILTIN_IDS as readonly string[]).includes(card.id)) return true;
  const w = stripNonDrive(normalize(card.title)).split(" ").filter(Boolean);
  return w.includes("drive") && w.some((x) => VIEW_WORDS.has(x));
}

/** Scenic cards fit only at 30+ minutes and when their own minutes fit. */
export function scenicFits(cardMinutes: number | undefined, profileMinutes: number): boolean {
  if (profileMinutes < MIN_SCENIC_DRIVE_MINUTES) return false;
  return typeof cardMinutes === "number" && cardMinutes <= profileMinutes;
}

const CAR_PHRASES = [
  "drive to",
  "drive over to",
  "drive out to",
  "drive toward",
  "drive towards",
  "drive somewhere",
  "driving to",
  "get in your car",
  "hop in the car",
  "take the car",
];

/** Local-only check for an explicit car trip in an AI first step. */
export function isCarDriveStep(step: string | undefined): boolean {
  if (!step) return false;
  const s = stripNonDrive(normalize(step));
  return CAR_PHRASES.some((p) => s.includes(` ${p} `));
}

/** Built-in ideas shown only when they fit the chosen time; scenic drives need 30+ too. */
export function fitsBuiltIn(s: { id: string; title: string; minutes: number }, minutes: number) {
  if (s.minutes > minutes) return false;
  return isScenicDrive(s) ? scenicFits(s.minutes, minutes) : true;
}

export const CAR_GUARD_STEP =
  "Pick your destination or route first. Need a place? Tap FIND A PLACE NEAR ME below.";

export const SCENIC_GUARD_STEP =
  "Pick your destination or route first. Need a place? Tap FIND A VIEW NEAR ME below.";

/** /moment is "right now": every AI idea must fit the chosen time, planAhead included. */
export function momentAiFits(
  a: { title: string; minutes?: number | undefined },
  minutes: number,
): boolean {
  if (typeof a.minutes !== "number" || a.minutes > minutes) return false;
  return isScenicDrive({ id: a.title, title: a.title }) ? scenicFits(a.minutes, minutes) : true;
}
