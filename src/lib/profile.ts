import activities from "@/assets/activities.jpg";
import mocktails from "@/assets/mocktails.jpg";
import faith from "@/assets/faith.jpg";
import myself from "@/assets/myself.jpg";
import art from "@/assets/art.jpg";
import bowling from "@/assets/bowling.jpg";
import support from "@/assets/support.jpg";
import gameday from "@/assets/gameday.jpg";
import progress from "@/assets/progress.jpg";
import dating from "@/assets/dating.jpg";

export type Category =
  | "drink"
  | "outside"
  | "quiet"
  | "creative"
  | "social"
  | "move"
  | "gameday"
  | "faith";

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
  { v: "story", l: "Story or parable", hint: "A well-known story or parable, told in one or two lines." },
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
  triggers: ["End of day", "Crowd"],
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

export const suggestions: Suggestion[] = [
  {
    id: "berry-spritz",
    title: "Berry spritz",
    caption: "2 min · in your kitchen",
    image: mocktails,
    cat: "drink",
    minutes: 5,
    energy: "low",
    social: "alone",
    cost: "cheap",
    mobility: "easy",
  },
  {
    id: "citrus-fizz",
    title: "Citrus fizz over ice",
    caption: "2 min · cold and sharp",
    image: mocktails,
    cat: "drink",
    minutes: 5,
    energy: "low",
    social: "alone",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "ginger-mule",
    title: "Ginger mule, no vodka",
    caption: "3 min · copper mug optional",
    image: mocktails,
    cat: "drink",
    minutes: 5,
    energy: "low",
    social: "people",
    cost: "cheap",
    mobility: "easy",
  },
  {
    id: "block-walk",
    title: "Walk the block",
    caption: "10 min · fresh air resets it",
    image: activities,
    cat: "outside",
    minutes: 15,
    energy: "med",
    social: "alone",
    cost: "free",
    mobility: "active",
  },
  {
    id: "porch-sit",
    title: "Sit outside, phone down",
    caption: "5 min · just breathe",
    image: activities,
    cat: "outside",
    minutes: 5,
    energy: "low",
    social: "alone",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "sunset-drive",
    title: "Drive somewhere with a view",
    caption: "30 min · windows down",
    image: progress,
    cat: "outside",
    minutes: 30,
    energy: "med",
    social: "alone",
    cost: "cheap",
    mobility: "easy",
  },
  {
    id: "box-breathe",
    title: "Box breathing",
    caption: "4 min · in 4, out 6",
    image: progress,
    cat: "quiet",
    minutes: 5,
    energy: "low",
    social: "alone",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "ride-wave",
    title: "Ride the wave",
    caption: "20 min · it peaks, then fades",
    image: myself,
    cat: "quiet",
    minutes: 30,
    energy: "low",
    social: "alone",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "short-prayer",
    title: "One short prayer",
    caption: "3 min · say it out loud",
    image: faith,
    cat: "faith",
    minutes: 5,
    energy: "low",
    social: "alone",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "walk-pray",
    title: "Walk and pray",
    caption: "20 min · slow pace",
    image: faith,
    cat: "faith",
    minutes: 30,
    energy: "med",
    social: "alone",
    cost: "free",
    mobility: "active",
  },
  {
    id: "serve-someone",
    title: "Do one thing for someone",
    caption: "30 min · gets you out of your head",
    image: support,
    cat: "faith",
    minutes: 30,
    energy: "med",
    social: "people",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "paint-hour",
    title: "Paint or sketch",
    caption: "45 min · nobody has to see it",
    image: art,
    cat: "creative",
    minutes: 60,
    energy: "med",
    social: "alone",
    cost: "cheap",
    mobility: "easy",
  },
  {
    id: "play-music",
    title: "Play or make a playlist",
    caption: "15 min · loud helps",
    image: art,
    cat: "creative",
    minutes: 15,
    energy: "low",
    social: "alone",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "cook-something",
    title: "Cook something real",
    caption: "40 min · hands busy",
    image: mocktails,
    cat: "creative",
    minutes: 60,
    energy: "med",
    social: "alone",
    cost: "cheap",
    mobility: "easy",
  },
  {
    id: "call-friend",
    title: "Call a friend",
    caption: "15 min · say you're white-knuckling",
    image: support,
    cat: "social",
    minutes: 15,
    energy: "low",
    social: "people",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "bowling",
    title: "Go bowling",
    caption: "60 min · loud, easy, alcohol-optional",
    image: bowling,
    cat: "social",
    minutes: 60,
    energy: "high",
    social: "people",
    cost: "cheap",
    mobility: "active",
  },
  {
    id: "coffee-meet",
    title: "Meet for coffee instead",
    caption: "30 min · same seat, better drink",
    image: dating,
    cat: "social",
    minutes: 30,
    energy: "med",
    social: "people",
    cost: "cheap",
    mobility: "easy",
  },
  {
    id: "gym-30",
    title: "30 hard minutes at the gym",
    caption: "30 min · burn it off",
    image: myself,
    cat: "move",
    minutes: 30,
    energy: "high",
    social: "alone",
    cost: "cheap",
    mobility: "active",
  },
  {
    id: "stretch",
    title: "Stretch on the floor",
    caption: "10 min · low effort, real relief",
    image: myself,
    cat: "move",
    minutes: 15,
    energy: "low",
    social: "alone",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "seat-stay",
    title: "Stay in your seat till the quarter ends",
    caption: "15 min · the bar line is the trap",
    image: gameday,
    cat: "gameday",
    minutes: 15,
    energy: "low",
    social: "people",
    cost: "free",
    mobility: "easy",
  },
  {
    id: "halftime-coffee",
    title: "Halftime coffee run",
    caption: "10 min · move at the break",
    image: gameday,
    cat: "gameday",
    minutes: 15,
    energy: "med",
    social: "people",
    cost: "cheap",
    mobility: "active",
  },
];

function score(s: Suggestion, p: Profile) {
  let n = 0;
  if (p.interests.includes(s.cat)) n += 3;
  if (s.energy === p.energy) n += 2;
  if (s.social === p.social) n += 2;
  if (s.mobility === p.mobility) n += 1;
  if (p.budget === "free" && s.cost === "free") n += 2;
  if (s.minutes <= p.minutes) n += 2;
  if (!p.spiritual && s.cat === "faith") n -= 5;
  if (p.liked.includes(s.id)) n += 2;
  if (p.rejected.includes(s.id)) n -= 8;
  return n;
}

/** Ranked suggestions for a category (or all), best personal fit first. */
export function rankedFor(p: Profile, cat?: Category): Suggestion[] {
  return suggestions
    .filter((s) => (cat ? s.cat === cat : true))
    .filter((s) => !p.rejected.includes(s.id))
    .sort((a, b) => score(b, p) - score(a, p));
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

/** One representative photo per category, so AI-invented ideas always show an image. */
export const categoryImages: Record<Category, string> = {
  drink: mocktails,
  outside: activities,
  quiet: progress,
  creative: art,
  social: bowling,
  move: myself,
  gameday: gameday,
  faith: faith,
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
  else if (p.body === "seated")
    tags.push({ kind: "energy", label: "No standing needed" });
  else if (p.energy === "low")
    tags.push({ kind: "energy", label: "Low energy ok" });
  else if (p.energy === "high")
    tags.push({ kind: "energy", label: "Burns energy" });
  else tags.push({ kind: "energy", label: "Easy pace" });

  const trigger = p.triggers.find((t) => /crowd|party|bar/i.test(t));
  if (trigger) tags.push({ kind: "trigger", label: `Skips ${trigger.toLowerCase()}` });
  else if (p.triggers.length)
    tags.push({ kind: "trigger", label: "Trigger safe" });

  tags.push({
    kind: "social",
    label: p.social === "alone" ? "Solo friendly" : "Good with people",
  });

  return tags.slice(0, 3);
}

/** Same tags as one scannable line. */
export function whyLine(
  p: Profile,
  s?: Parameters<typeof whyTags>[1],
): string {
  return whyTags(p, s)
    .map((t) => t.label)
    .join(" \u00b7 ");
}
