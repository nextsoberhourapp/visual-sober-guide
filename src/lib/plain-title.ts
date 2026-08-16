/**
 * Keeps activity titles plain and easy to read.
 * Short, everyday words — never "Window Greenery Breath Meditation".
 */

const MAX_CHARS = 26;

/** Fancy words swapped for the way people actually talk. */
const swaps: [RegExp, string][] = [
  [/\bmeditations?\b/gi, "quiet"],
  [/\bmeditative\b/gi, "quiet"],
  [/\bmindfulness\b/gi, "quiet"],
  [/\bmindful\b/gi, "slow"],
  [/\brituals?\b/gi, ""],
  [/\bprotocols?\b/gi, ""],
  [/\bpracticed?\b/gi, ""],
  [/\bsequences?\b/gi, ""],
  [/\bimmersions?\b/gi, ""],
  [/\bexcursions?\b/gi, "trip"],
  [/\bexpeditions?\b/gi, "trip"],
  [/\breflections?\b/gi, "think"],
  [/\bcontemplations?\b/gi, "think"],
  [/\bvisualization\b/gi, "picture it"],
  [/\baffirmations?\b/gi, "good words"],
  [/\bgratitude\b/gi, "thank-yous"],
  [/\bgreenery\b/gi, "green"],
  [/\billuminations?\b/gi, "light"],
  [/\bexploration\b/gi, "look around"],
  [/\bsensory\b/gi, ""],
  [/\bholistic\b/gi, ""],
  [/\bintentional(ly)?\b/gi, ""],
  [/\bgrounding\b/gi, "steady"],
  [/\bregulation\b/gi, "calm"],
  [/\brestorative\b/gi, "calm"],
  [/\btherapeutic\b/gi, "calm"],
  [/\bexercises?\b/gi, ""],
  [/\bactivity\b/gi, ""],
  [/\bsession\b/gi, ""],
  [/\bchallenge\b/gi, ""],
  [/\bjourney\b/gi, ""],
  [/\bexperience\b/gi, ""],
];

const tidy = (s: string) =>
  s
    .replace(/[—–]/g, " ")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([,.:;])/g, "$1")
    .replace(/^[\s,:;-]+|[\s,:;-]+$/g, "")
    .trim();

const sentenceCase = (s: string) =>
  s.length ? s.charAt(0).toUpperCase() + s.slice(1) : s;

/** Plain-language version of an activity title. */
export function plainTitle(raw: string): string {
  if (!raw) return raw;
  let t = tidy(raw);

  for (const [re, to] of swaps) t = tidy(t.replace(re, to));

  // Lower-case the shouty middle words so it reads like speech.
  t = t
    .split(/\s+/)
    .map((w, n) => (n === 0 || w.length <= 3 || /^[A-Z]{2,}$/.test(w) ? w : w.toLowerCase()))
    .join(" ");

  // Split off anything after a colon — the first part is the real idea.
  const head = t.split(/[:|]/)[0]?.trim();
  if (head && head.length >= 12) t = head;

  // Still long? Keep the first four words.
  if (t.length > MAX_CHARS) {
    const words = t.split(/\s+/);
    t = words.slice(0, 4).join(" ");
  }
  // Still long? Keep three.
  if (t.length > MAX_CHARS + 6) {
    t = t.split(/\s+/).slice(0, 3).join(" ");
  }

  t = tidy(t);
  return sentenceCase(t) || sentenceCase(tidy(raw));
}

/** Same idea for the short "why" line under a title. */
export function plainLine(raw: string): string {
  if (!raw) return raw;
  let t = tidy(raw);
  for (const [re, to] of swaps) t = tidy(t.replace(re, to));
  return sentenceCase(t);
}
