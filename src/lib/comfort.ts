/**
 * Accessibility & Comfort preferences.
 *
 * These preferences stay on this device only. They are never sent to a
 * server, the AI, analytics or Maps. Any future provider-reported venue
 * accessibility (e.g. Google Places) must be labeled "provider-reported",
 * never "independently verified".
 *
 * Answers: "yes" = the person requests this accommodation; "no" = not
 * required (a "no" must never exclude or filter out accessible places);
 * "prefer_not" = unanswered (the default).
 */

export const COMFORT_KEY = "nsh.comfort";
export const COMFORT_VERSION = 1;
export const COMFORT_FIELDS = ["stepFree", "seating", "restroom", "quiet", "shortWalks"] as const;

export type ComfortField = (typeof COMFORT_FIELDS)[number];
export type ComfortAnswer = "yes" | "no" | "prefer_not";
export type ComfortPrefs = Record<ComfortField, ComfortAnswer>;
export type SaveResult =
  | { ok: true }
  | { ok: false; reason: "unavailable" | "unsupported_version" | "invalid" };

const ANSWERS: readonly ComfortAnswer[] = ["yes", "no", "prefer_not"];

export const DEFAULT_COMFORT: Readonly<ComfortPrefs> = Object.freeze({
  stepFree: "prefer_not",
  seating: "prefer_not",
  restroom: "prefer_not",
  quiet: "prefer_not",
  shortWalks: "prefer_not",
});

function isField(f: unknown): f is ComfortField {
  return typeof f === "string" && (COMFORT_FIELDS as readonly string[]).includes(f);
}

function isAnswer(a: unknown): a is ComfortAnswer {
  return typeof a === "string" && (ANSWERS as readonly string[]).includes(a);
}

function isPlainObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function storage(): Storage | null {
  try {
    if (typeof window === "undefined" || !window) return null;
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

function sanitize(raw: unknown): ComfortPrefs {
  const out: ComfortPrefs = { ...DEFAULT_COMFORT };
  if (!isPlainObject(raw)) return out;
  for (const f of COMFORT_FIELDS) {
    const v = raw[f];
    if (isAnswer(v)) out[f] = v;
  }
  return out;
}

/** Read-only: never writes to storage. */
function readRaw(): { status: "none" | "ok" | "unsupported"; prefs: ComfortPrefs } {
  const none = { status: "none" as const, prefs: { ...DEFAULT_COMFORT } };
  const s = storage();
  if (!s) return none;
  let text: string | null;
  try {
    text = s.getItem(COMFORT_KEY);
  } catch {
    return none;
  }
  if (text == null) return none;
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return none;
  }
  if (!isPlainObject(parsed)) return none;
  if (parsed["v"] !== COMFORT_VERSION) {
    return "v" in parsed ? { status: "unsupported", prefs: { ...DEFAULT_COMFORT } } : none;
  }
  if (!isPlainObject(parsed["prefs"])) return none;
  return { status: "ok", prefs: sanitize(parsed["prefs"]) };
}

export function loadComfort(): ComfortPrefs {
  return readRaw().prefs;
}

export function saveComfort(prefs: Partial<ComfortPrefs> | unknown): SaveResult {
  try {
    const s = storage();
    if (!s) return { ok: false, reason: "unavailable" };
    if (readRaw().status === "unsupported") return { ok: false, reason: "unsupported_version" };
    s.setItem(COMFORT_KEY, JSON.stringify({ v: COMFORT_VERSION, prefs: sanitize(prefs) }));
    return { ok: true };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

export function setComfortAnswer(field: ComfortField, answer: ComfortAnswer): SaveResult {
  if (!isField(field) || !isAnswer(answer)) return { ok: false, reason: "invalid" };
  const current = loadComfort();
  current[field] = answer;
  return saveComfort(current);
}

export function clearComfort(): boolean {
  try {
    const s = storage();
    if (!s) return false;
    s.removeItem(COMFORT_KEY);
    return true;
  } catch {
    return false;
  }
}

/** Only the fields answered "yes", in field order. */
export function requestedAccommodations(prefs: ComfortPrefs): ComfortField[] {
  const clean = sanitize(prefs);
  return COMFORT_FIELDS.filter((f) => clean[f] === "yes");
}
