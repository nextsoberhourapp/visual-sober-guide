/**
 * Builds every cloud-AI request body so the same privacy rules apply on every screen.
 *
 * The app only sends FIXED choices the person tapped (time, energy, body, budget, ...).
 * It never adds the saved name, photo, contacts, phone numbers, stories, wins, saved spots,
 * GPS coordinates, the typed "cause", liked/rejected history or mood.
 *
 * The server-side `sanitize*` helpers below rebuild each request field by field
 * (never pass-through), so older clients that still send removed fields are accepted
 * but those fields are dropped before any prompt is built.
 */
import type { Profile } from "./profile";

/* ---------------- Fixed choice lists ---------------- */

/** Canonical trigger tags that may reach AI. "Not sure" is a Moment-only UI choice and never an AI tag. */
export const BUILTIN_TRIGGERS = [
  "Stress",
  "Loneliness",
  "Boredom",
  "Anger",
  "Relationship problems",
  "Celebration",
  "Social pressure",
  "End of day",
  "Crowd",
] as const;

/** Older stored wording, normalized before sending. */
export const LEGACY_TRIGGER_ALIASES: Record<string, string> = {
  Lonely: "Loneliness",
  Celebrating: "Celebration",
};

/** Dating & Confidence goal options (including the three intimacy options). */
export const CONFIDENCE_GOALS = [
  "Talk to people",
  "Flirt",
  "Dance",
  "Stop overthinking",
  "Feel attractive",
  "Feel sexually confident",
  "Join conversations",
  "Handle rejection",
  "Feel less awkward",
  "Be more outgoing",
  "Show attraction out loud",
  "Say what I want and don't want",
  "Slow down and stay present sober",
] as const;

export const FAITH_TRADITIONS = [
  "Christian",
  "Catholic",
  "Jewish",
  "Muslim",
  "Buddhist",
  "Spiritual, not religious",
] as const;

export const READING_STYLES = ["verse", "story", "plain", "poetic"] as const;
export const FAITH_MOMENTS = ["craving", "anxiety", "loneliness", "anger", "celebration"] as const;
export const FAITH_INTENTS = [
  "encouragement",
  "prayer or reflection",
  "spiritual guidance",
  "a faith-based activity",
] as const;
export const SECULAR_INTENTS = [
  "encourage me",
  "help me reset",
  "give me something to do",
] as const;
export const SECULAR_STYLES = ["quote", "plain", "science", "philosophy"] as const;
export const HELP_KINDS = ["say", "join", "flirt", "awkward", "calm"] as const;

const ENERGY = ["low", "med", "high"] as const;
const BODY = ["seated", "light", "athletic"] as const;
const BUDGET = ["free", "cheap"] as const;
const SOCIAL = ["alone", "people", "with people"] as const;
const MOBILITY = ["easy", "active"] as const;
const CATS = [
  "drink",
  "outside",
  "quiet",
  "creative",
  "social",
  "move",
  "gameday",
  "faith",
] as const;
const PETS = ["dog", "cat", "other", "none"] as const;
const PLACES = ["home", "out", "any"] as const;
const VIBES = ["calm", "fun", "social", "active"] as const;

function pick<T extends string>(list: readonly T[], v: unknown, fallback: T): T {
  return typeof v === "string" && (list as readonly string[]).includes(v) ? (v as T) : fallback;
}
function pickOrNull<T extends string>(list: readonly T[], v: unknown): T | null {
  return typeof v === "string" && (list as readonly string[]).includes(v) ? (v as T) : null;
}
/* Exact button values per screen (copied from moment.tsx, game-plan.tsx, SpiritualFlow.tsx). */
const MOMENT_PLACES = [
  "home alone",
  "with friends who are drinking",
  "a restaurant or bar",
  "at work",
  "a hotel or traveling",
  "in my car",
  "somewhere else",
] as const;
const MOMENT_URGES = ["mild", "strong", "very strong", "out of control"] as const;
const MOMENT_NEAR = [
  "yes, it is right here",
  "no",
  "someone is offering it to me",
  "I already started drinking",
] as const;
const MOMENT_TONES = ["gentle", "straight talk", "spiritual", "keep me distracted"] as const;
const GAMEDAY_PLACES = [
  "at the stadium or arena",
  "at a sports bar",
  "at a watch party",
  "watching at home",
  "at a restaurant",
  "tailgating outside",
] as const;
const GAMEDAY_NEAR = [
  "everyone around me is drinking",
  "a few people are drinking",
  "nobody is really drinking",
  "I already started drinking",
] as const;
const GAMEDAY_TONES = ["keep me distracted"] as const;
const FAITH_TONES = ["spiritual"] as const;
const QUIET_TONES = ["straight"] as const;

type MomentChoices = {
  place: string | null;
  urge: string | null;
  alcoholNear: string | null;
  supportTone: string | null;
};
/** Exact-match per request type; anything else (missing/unknown kind, tampered) becomes null. */
function momentChoices(r: Record<string, unknown>): MomentChoices {
  const none = { place: null, urge: null, alcoholNear: null, supportTone: null };
  if (r["kind"] === "faith-reading")
    return { ...none, supportTone: pickOrNull(FAITH_TONES, r["supportTone"]) };
  if (r["kind"] === "secular-reading")
    return { ...none, supportTone: pickOrNull(QUIET_TONES, r["supportTone"]) };
  if (r["kind"] !== "ideas") return none;
  if (r["cat"] === "gameday") {
    return {
      place: pickOrNull(GAMEDAY_PLACES, r["place"]),
      urge: null,
      alcoholNear: pickOrNull(GAMEDAY_NEAR, r["alcoholNear"]),
      supportTone: pickOrNull(GAMEDAY_TONES, r["supportTone"]),
    };
  }
  return {
    place: pickOrNull(MOMENT_PLACES, r["place"]),
    urge: pickOrNull(MOMENT_URGES, r["urge"]),
    alcoholNear: pickOrNull(MOMENT_NEAR, r["alcoholNear"]),
    supportTone: pickOrNull(MOMENT_TONES, r["supportTone"]),
  };
}
function minutesOf(v: unknown, fallback = 15): number {
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? Math.min(Math.round(n), 240) : fallback;
}

/** Only exact matches to the built-in list pass (legacy wording normalized); typed text and "Not sure" are dropped. */
export function triggerTags(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  const out: string[] = [];
  for (const raw of list) {
    if (typeof raw !== "string") continue;
    const t: string = (Object.prototype.hasOwnProperty.call(LEGACY_TRIGGER_ALIASES, raw) && LEGACY_TRIGGER_ALIASES[raw]) || raw;
    if ((BUILTIN_TRIGGERS as readonly string[]).includes(t) && !out.includes(t)) out.push(t);
  }
  return out.slice(0, 8);
}

function interestTags(list: unknown): string[] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((x): x is string => (CATS as readonly string[]).includes(x as string))
    .slice(0, 8);
}

/* ---------------- Redaction ---------------- */

const REMOVED = "[removed]";

function escapeRegExp(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Phone-like runs: digits with spaces, dots, dashes, parentheses or a leading +. */
const PHONE_RUN = /\+?\(?\d[\d\s().-]{5,}\d/g;

/**
 * RISK REDUCTION ONLY — NOT A GUARANTEE.
 * Replaces email addresses, phone-number patterns (7+ digits) and saved contact names
 * with "[removed]". Free text can still contain other identifying details (addresses,
 * nicknames, unusual spellings, names not saved as contacts). False positives are accepted.
 * Only a copy is redacted; displayed or saved text is never changed.
 */
export function redactText(text: string, contactNames: readonly string[] = []): string {
  let out = String(text ?? "");

  // Emails: token-based, linear time. A token with "x@y.z" shape is replaced.
  out = out
    .split(/(\s+)/)
    .map((tok) => {
      const at = tok.indexOf("@");
      if (at > 0 && tok.indexOf(".", at + 2) > at + 1 && !/\s/.test(tok)) return REMOVED;
      return tok;
    })
    .join("");

  // Phones: 7 or more digits in a phone-shaped run.
  out = out.replace(PHONE_RUN, (m) => (m.replace(/\D/g, "").length >= 7 ? REMOVED : m));

  // Saved contact names: whole word, case-insensitive, Unicode-aware, min 3 letters.
  const names = new Set<string>();
  for (const raw of contactNames) {
    const full = String(raw ?? "").trim();
    if (full.length >= 3) names.add(full);
    for (const part of full.split(/\s+/)) if (part.length >= 3) names.add(part);
  }
  // Longest first so "Coach Mike" is replaced before "Mike".
  for (const name of [...names].sort((a, b) => b.length - a.length)) {
    const re = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegExp(name)}(?![\\p{L}\\p{N}])`, "giu");
    out = out.replace(re, REMOVED);
  }
  return out;
}

/* ---------------- Guide ---------------- */

export type GuideMsg = { role: "user" | "assistant"; content: string; failed?: boolean };
export type GuideWire = { role: "user" | "assistant"; content: string };

/**
 * At most 3 messages: [previous user, previous assistant, current user] — or just the
 * current user message. Always ends with "user", never starts with "assistant".
 * A failed or empty previous reply drops the whole previous exchange.
 */
export function guideConversation(msgs: readonly GuideMsg[]): GuideWire[] {
  const list = (Array.isArray(msgs) ? msgs : []).filter(
    (m) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string",
  );
  // Drop anything after the last user message (the conversation must end with user).
  let end = list.length - 1;
  while (end >= 0 && list[end]!.role !== "user") end -= 1;
  if (end < 0) return [];
  const current = list[end]!;
  if (!current.content.trim()) return [];
  const prevA = list[end - 1];
  const prevU = list[end - 2];
  if (
    prevA &&
    prevU &&
    prevA.role === "assistant" &&
    !prevA.failed &&
    prevA.content.trim() &&
    prevU.role === "user" &&
    prevU.content.trim()
  ) {
    return [prevU, prevA, current].map((m) => ({ role: m.role, content: m.content }));
  }
  return [{ role: "user", content: current.content }];
}

export function buildGuideRequest(msgs: readonly GuideMsg[], contactNames: readonly string[]) {
  return {
    messages: guideConversation(msgs).map((m) => ({
      role: m.role,
      content: redactText(m.content, contactNames).slice(0, 2000),
    })),
  };
}

/**
 * Guide reply when no AI text came back. Only `"off"` (consent is not "yes") may tell
 * the person to turn AI on; real failures (busy, unavailable, credits, offline) never do.
 */
export function guideFailureReply(error: unknown): string {
  if (error === "off") {
    return "I can't reach the guide right now. The Profile screen has your setup, and Support has your people. Turn on AI ideas in You.";
  }
  if (error === "busy") return "A lot of people are asking right now — try again in a moment.";
  return "I can't reach the guide right now. The Profile screen has your setup, and Support has your people.";
}

/** Server side: same normalization; emails/phones redacted again on a copy. */
export function sanitizeGuideInput(raw: unknown): { messages: GuideWire[] } {
  const r = (raw ?? {}) as { messages?: unknown };
  const msgs = Array.isArray(r.messages) ? (r.messages as GuideMsg[]) : [];
  return {
    messages: guideConversation(
      msgs.map((m) => ({
        role: m?.role,
        content: typeof m?.content === "string" ? m.content.slice(0, 2000) : "",
      })) as GuideMsg[],
    ).map((m) => ({ role: m.role, content: redactText(m.content) })),
  };
}

/* ---------------- Activity ideas ---------------- */

export type AdventuresKind = "ideas" | "faith-reading" | "secular-reading";

export type AdventuresRequest = {
  kind: AdventuresKind;
  energy: string;
  body: string;
  minutes: number;
  budget: string;
  social: string;
  mobility: string;
  spiritual: boolean;
  triggers: string[];
  interests: string[];
  cat: string | null;
  place: string | null;
  urge: string | null;
  alcoholNear: string | null;
  supportTone: string | null;
  faithTradition: string | null;
  faithIntent: string | null;
  readingStyle: string | null;
  faithMoment: string | null;
  secularIntent: string | null;
  secularStyle: string | null;
};

type AdventureOpts = {
  minutes?: number;
  social?: string;
  spiritual?: boolean;
  cat?: string | null;
  place?: string | null;
  urge?: string | null;
  alcoholNear?: string | null;
  supportTone?: string | null;
  /** Extra tapped trigger (Moment flow). Still filtered to the built-in list. */
  extraTrigger?: string | null;
  faith?: {
    tradition: string | null;
    intent: string | null;
    readingStyle: string | null;
    moment: string | null;
  };
  secular?: { intent: string | null; style: string | null; moment: string | null };
};

export function buildAdventuresRequest(profile: Profile, o: AdventureOpts = {}): AdventuresRequest {
  return sanitizeAdventuresInput({
    kind: o.faith ? "faith-reading" : o.secular ? "secular-reading" : "ideas",
    energy: profile.energy,
    body: profile.body,
    minutes: o.minutes ?? profile.minutes,
    budget: profile.budget,
    social: o.social ?? profile.social,
    mobility: profile.mobility,
    spiritual: o.spiritual ?? profile.spiritual,
    triggers: [...(o.extraTrigger ? [o.extraTrigger] : []), ...profile.triggers],
    interests: profile.interests,
    cat: o.cat ?? null,
    place: o.place ?? null,
    urge: o.urge ?? null,
    alcoholNear: o.alcoholNear ?? null,
    supportTone: o.supportTone ?? null,
    faithTradition: o.faith?.tradition ?? null,
    faithIntent: o.faith?.intent ?? null,
    readingStyle: o.faith?.readingStyle ?? null,
    faithMoment: o.faith?.moment ?? o.secular?.moment ?? null,
    secularIntent: o.secular?.intent ?? null,
    secularStyle: o.secular?.style ?? null,
  });
}

/** Rebuilds the request from allowed fields only. Faith fields only for kind "faith-reading". */
export function sanitizeAdventuresInput(raw: unknown): AdventuresRequest {
  const r = (raw ?? {}) as Record<string, unknown>;
  const legacyFaith = typeof r["faithIntent"] === "string" && r["faithIntent"];
  const legacySecular = typeof r["secularIntent"] === "string" && r["secularIntent"];
  const kind: AdventuresKind =
    r["kind"] === "faith-reading" || r["kind"] === "secular-reading" || r["kind"] === "ideas"
      ? (r["kind"] as AdventuresKind)
      : legacyFaith
        ? "faith-reading"
        : legacySecular
          ? "secular-reading"
          : "ideas";
  const faith = kind === "faith-reading";
  const secular = kind === "secular-reading";
  return {
    kind,
    energy: pick(ENERGY, r["energy"], "med"),
    body: pick(BODY, r["body"], "light"),
    minutes: minutesOf(r["minutes"]),
    budget: pick(BUDGET, r["budget"], "cheap"),
    social: pick(SOCIAL, r["social"], "alone"),
    mobility: pick(MOBILITY, r["mobility"], "easy"),
    spiritual: r["spiritual"] === true,
    triggers: triggerTags(r["triggers"]),
    interests: interestTags(r["interests"]),
    cat: pickOrNull(CATS, r["cat"]),
    ...momentChoices(r),
    faithTradition: faith ? pickOrNull(FAITH_TRADITIONS, r["faithTradition"]) : null,
    faithIntent: faith ? pickOrNull(FAITH_INTENTS, r["faithIntent"]) : null,
    readingStyle: faith ? pickOrNull(READING_STYLES, r["readingStyle"]) : null,
    faithMoment: faith || secular ? pickOrNull(FAITH_MOMENTS, r["faithMoment"]) : null,
    secularIntent: secular ? pickOrNull(SECULAR_INTENTS, r["secularIntent"]) : null,
    secularStyle: secular ? pickOrNull(SECULAR_STYLES, r["secularStyle"]) : null,
  };
}

/* ---------------- Animals ---------------- */

export type AnimalsRequest = {
  pet: string;
  place: string;
  vibe: string;
  minutes: number;
  budget: string;
  energy: string;
  body: string;
  social: string;
  mobility: string;
  interests: string[];
  triggers: string[];
};

export function buildAnimalsRequest(
  profile: Profile,
  prefs: { pet: string; place: string; vibe: string },
): AnimalsRequest {
  return sanitizeAnimalsInput({ ...prefs, ...pickProfile(profile) });
}

function pickProfile(p: Profile) {
  return {
    minutes: p.minutes,
    budget: p.budget,
    energy: p.energy,
    body: p.body,
    social: p.social,
    mobility: p.mobility,
    interests: p.interests,
    triggers: p.triggers,
  };
}

export function sanitizeAnimalsInput(raw: unknown): AnimalsRequest {
  const r = (raw ?? {}) as Record<string, unknown>;
  return {
    pet: pick(PETS, r["pet"], "none"),
    place: pick(PLACES, r["place"], "any"),
    vibe: pick(VIBES, r["vibe"], "calm"),
    minutes: minutesOf(r["minutes"]),
    budget: pick(BUDGET, r["budget"], "cheap"),
    energy: pick(ENERGY, r["energy"], "med"),
    body: pick(BODY, r["body"], "light"),
    social: pick(SOCIAL, r["social"], "alone"),
    mobility: pick(MOBILITY, r["mobility"], "easy"),
    interests: interestTags(r["interests"]),
    triggers: triggerTags(r["triggers"]),
  };
}

/* ---------------- Dating & Confidence ---------------- */

export type ConfidenceProfile = {
  energy: string;
  body: string;
  social: string;
  minutes: number;
  triggers: string[];
  interests: string[];
};

function sanitizeConfidenceProfile(raw: unknown): ConfidenceProfile {
  const r = (raw ?? {}) as Record<string, unknown>;
  return {
    energy: pick(ENERGY, r["energy"], "med"),
    body: pick(BODY, r["body"], "light"),
    social: pick(SOCIAL, r["social"], "alone"),
    minutes: minutesOf(r["minutes"]),
    triggers: triggerTags(r["triggers"]),
    interests: interestTags(r["interests"]),
  };
}

export type ChallengeRequest = { goal: string; profile: ConfidenceProfile };
export type HelpRequest = { kind: (typeof HELP_KINDS)[number]; profile: ConfidenceProfile };

export function buildConfidenceChallengeRequest(goal: string, profile: Profile): ChallengeRequest {
  return sanitizeChallengeInput({ goal, profile: pickProfile(profile) });
}
export function buildConfidenceHelpRequest(kind: string, profile: Profile): HelpRequest {
  return sanitizeHelpInput({ kind, profile: pickProfile(profile) });
}

/** `intimacy`, `seen` and any other legacy field are ignored. Goal must be a fixed option. */
export function sanitizeChallengeInput(raw: unknown): ChallengeRequest {
  const r = (raw ?? {}) as Record<string, unknown>;
  return {
    goal: pick(CONFIDENCE_GOALS, r["goal"], "Talk to people"),
    profile: sanitizeConfidenceProfile(r["profile"]),
  };
}
export function sanitizeHelpInput(raw: unknown): HelpRequest {
  const r = (raw ?? {}) as Record<string, unknown>;
  return {
    kind: pick(HELP_KINDS, r["kind"], "say"),
    profile: sanitizeConfidenceProfile(r["profile"]),
  };
}

/* ---------------- Local repeat filter ---------------- */

/** Replaces sending liked/rejected lists: drop ideas the person already passed on. */
export function filterRepeats<T extends { title: string }>(
  items: readonly T[],
  rejected: readonly string[],
): T[] {
  const seen = new Set(rejected.map((r) => r.trim().toLowerCase()));
  return items.filter((a) => !seen.has(a.title.trim().toLowerCase()));
}
