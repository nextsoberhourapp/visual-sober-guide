export type Category =
  "drink" | "outside" | "quiet" | "creative" | "social" | "move" | "gameday" | "faith";

export type Suggestion = {
  id: string;
  title: string;
  caption: string;
  image: string;
  cat: Category;
  minutes: number;
  energy: "low" | "med" | "high";
  social: "alone" | "people";
  cost: "free" | "cheap";
  mobility: "easy" | "active";
  /** Library-pass fields (optional; older built-ins omit them). */
  firstStep?: string;
  where?: "home" | "out";
  /** Hidden when the person's body setting is "seated". */
  activeOnly?: boolean;
  /** Uses the existing pick-a-place-first handoff. */
  needsDestination?: boolean;
  status?: "active" | "retired";
  since?: string;
  tags?: string[];
};

export type Body = "seated" | "light" | "athletic";

export type Contact = {
  id: string;
  name: string;
  role: string;
  phone: string;
};

export type ReadingStyle = "verse" | "story" | "plain" | "poetic";

export const readingStyles: { v: ReadingStyle; l: string; hint: string }[] = [
  { v: "verse", l: "Short verse", hint: "One short verse or line, nothing more." },
  {
    v: "story",
    l: "Story or parable",
    hint: "A well-known story or parable, told in one or two lines.",
  },
  { v: "plain", l: "Plain meaning", hint: "Everyday plain-language wording, no archaic phrasing." },
  { v: "poetic", l: "Poetic", hint: "Lyrical, contemplative wording; poetry or psalm-like lines." },
];

export type VoiceName = "Calm" | "Warm" | "Steady";

export type Profile = {
  name: string;
  photo?: string;
  interests: Category[];
  mood: "low" | "steady" | "wired";
  energy: "low" | "med" | "high";
  body: Body;
  minutes: number;
  budget: "free" | "cheap";
  social: "alone" | "people";
  mobility: "easy" | "active";
  spiritual: boolean;
  tradition: string;
  readingStyle: ReadingStyle;
  cause: string;
  triggers: string[];
  liked: string[];
  rejected: string[];
  contacts: Contact[];
  voice: VoiceName;
  autoplay: boolean;
};

export const timeOptions = [5, 10, 15, 20, 30, 60] as const;

export const defaultProfile: Profile = {
  name: "Alex",
  interests: ["drink", "outside", "gameday", "faith"],
  mood: "steady",
  energy: "med",
  body: "light",
  minutes: 15,
  budget: "cheap",
  social: "alone",
  mobility: "easy",
  spiritual: true,
  tradition: "",
  readingStyle: "verse",
  cause: "",
  triggers: [],
  liked: [],
  rejected: [],
  contacts: [
    { id: "c1", name: "Jess", role: "Sister", phone: "" },
    { id: "c2", name: "Coach Mike", role: "Sponsor", phone: "" },
    { id: "c3", name: "Pastor Ruiz", role: "Faith", phone: "" },
  ],
  voice: "Calm",
  autoplay: true,
};

export function saveContacts(contacts: Contact[]) {
  saveProfile({ ...loadProfile(), contacts });
}

export function newContactId() {
  return `c${Date.now().toString(36)}`;
}

/** Digits-only phone for tel:/sms: links. */
export function telHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function smsHref(phone: string, body?: string) {
  const n = phone.replace(/[^\d+]/g, "");
  return body ? `sms:${n}?&body=${encodeURIComponent(body)}` : `sms:${n}`;
}

const KEY = "nsh.profile";

export function loadProfile(): Profile {
  if (typeof window === "undefined") return defaultProfile;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? { ...defaultProfile, ...JSON.parse(raw) } : defaultProfile;
  } catch {
    return defaultProfile;
  }
}

export function saveProfile(p: Profile) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* ignore */
  }
}

export function markLiked(id: string) {
  const p = loadProfile();
  saveProfile({
    ...p,
    liked: [...new Set([...p.liked, id])],
    rejected: p.rejected.filter((r) => r !== id),
  });
}

export function markRejected(id: string) {
  const p = loadProfile();
  saveProfile({
    ...p,
    rejected: [...new Set([...p.rejected, id])],
    liked: p.liked.filter((r) => r !== id),
  });
}

export const categoryLabels: Record<Category, string> = {
  drink: "Cold, fizzy, fast",
  outside: "Step outside",
  quiet: "Sit quiet",
  creative: "Make something",
  social: "Be around people",
  move: "Get moving",
  gameday: "Game day",
  faith: "Faith & quiet",
};

export const bodyLabels: Record<Body, string> = {
  seated: "Seated friendly",
  light: "Light movement",
  athletic: "Full athletic",
};

export type Adventure = {
  id: string;
  title: string;
  why: string;
  firstStep: string;
  cat: Category;
  minutes: number;
};

export type WhyTag = {
  kind: "time" | "trigger" | "energy" | "social";
  label: string;
};

/**
 * 2-3 tiny "Why you'll like this" tags from the saved profile and triggers.
 * Icon + two or three words each — meant to be scanned, not read.
 */
export function whyTags(
  p: Profile,
  s?: {
    minutes?: number;
    energy?: Suggestion["energy"];
    social?: Suggestion["social"];
    cost?: Suggestion["cost"];
    cat?: Category;
  },
): WhyTag[] {
  const tags: WhyTag[] = [];
  const mins = s?.minutes && s.minutes <= p.minutes ? s.minutes : p.minutes;
  tags.push({ kind: "time", label: `Fits ${mins} min` });

  if (s?.cat && p.interests.includes(s.cat))
    tags.push({ kind: "energy", label: "Your kind of thing" });
  else if (p.body === "seated") tags.push({ kind: "energy", label: "No standing needed" });
  else if (p.energy === "low") tags.push({ kind: "energy", label: "Low energy ok" });
  else if (p.energy === "high") tags.push({ kind: "energy", label: "Burns energy" });
  else tags.push({ kind: "energy", label: "Easy pace" });

  const trigger = p.triggers.find((t) => /crowd|party|bar/i.test(t));
  if (trigger) tags.push({ kind: "trigger", label: `Skips ${trigger.toLowerCase()}` });
  else if (p.triggers.length) tags.push({ kind: "trigger", label: "Trigger safe" });

  tags.push({
    kind: "social",
    label: p.social === "alone" ? "Solo friendly" : "Good with people",
  });

  return tags.slice(0, 3);
}

/** Same tags as one scannable line. */
export function whyLine(p: Profile, s?: Parameters<typeof whyTags>[1]): string {
  return whyTags(p, s)
    .map((t) => t.label)
    .join(" \u00b7 ");
}

/** Locally stored proof of finished sober moments. Never leaves the device. */
export type Win = { at: number; minutes: number; title?: string };

const WINS_KEY = "nsh.wins";

export function loadWins(): Win[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(WINS_KEY);
    const list = raw ? (JSON.parse(raw) as Win[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

export function logWin(minutes: number, title?: string): Win[] {
  if (typeof window === "undefined") return [];
  const next = [...loadWins(), { at: Date.now(), minutes, ...(title ? { title } : {}) }].slice(-500);
  try {
    window.localStorage.setItem(WINS_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  return next;
}

/** Total protected minutes, rounded to whole hours for display. */
export function winTotals(wins: Win[]) {
  const minutes = wins.reduce((n, w) => n + (w.minutes || 0), 0);
  const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const weekMinutes = wins
    .filter((w) => w.at >= weekAgo)
    .reduce((n, w) => n + (w.minutes || 0), 0);
  return {
    count: wins.length,
    minutes,
    hours: Math.round((minutes / 60) * 10) / 10,
    weekMinutes,
    weekHours: Math.round((weekMinutes / 60) * 10) / 10,
  };
}
