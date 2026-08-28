/**
 * Verified secular lines used by the NOT SPIRITUAL path.
 * Nothing here is invented. Entries marked `verbatim: false` are plain-language
 * summaries of a well-established idea and are never shown in quotation marks.
 * No prayer, scripture or religious language belongs in this file.
 */

export type SecularTheme =
  | "steady"
  | "courage"
  | "still"
  | "hope"
  | "gratitude"
  | "outdoors"
  | "making"
  | "serving"
  | "notalone"
  | "startagain";

export type SecularEnergy = "low" | "med" | "high";

/** Which secular reading style an entry fits best. */
export type SecularStyle = "quote" | "plain" | "science" | "philosophy";

export type SecularLine = {
  text: string;
  source: string;
  /** true = exact wording from the named person. false = summary of an idea. */
  verbatim: boolean;
  styles: SecularStyle[];
  themes: SecularTheme[];
  energy: SecularEnergy[];
};

export const secularLines: SecularLine[] = [
  // ---------------- Stoic philosophy ----------------
  {
    text: "You have power over your mind — not outside events. Realize this, and you will find strength.",
    source: "Marcus Aurelius, Meditations",
    verbatim: true,
    styles: ["quote", "philosophy"],
    themes: ["steady", "courage"],
    energy: ["low", "med", "high"],
  },
  {
    text: "The happiness of your life depends upon the quality of your thoughts.",
    source: "Marcus Aurelius, Meditations",
    verbatim: true,
    styles: ["quote", "philosophy"],
    themes: ["steady", "hope"],
    energy: ["low", "med"],
  },
  {
    text: "We suffer more often in imagination than in reality.",
    source: "Seneca, Letters to Lucilius",
    verbatim: true,
    styles: ["quote", "philosophy"],
    themes: ["still", "steady"],
    energy: ["low", "med"],
  },
  {
    text: "It is not that we have a short time to live, but that we waste much of it.",
    source: "Seneca, On the Shortness of Life",
    verbatim: true,
    styles: ["quote", "philosophy"],
    themes: ["startagain", "courage"],
    energy: ["med", "high"],
  },
  {
    text: "Men are disturbed not by things, but by the views which they take of things.",
    source: "Epictetus, Enchiridion",
    verbatim: true,
    styles: ["quote", "philosophy"],
    themes: ["steady", "still"],
    energy: ["low", "med"],
  },
  {
    text: "Make the best use of what is in your power, and take the rest as it happens.",
    source: "Epictetus, Discourses",
    verbatim: true,
    styles: ["quote", "philosophy"],
    themes: ["steady", "courage", "startagain"],
    energy: ["low", "med", "high"],
  },
  {
    text: "Stoics split the world into what you control and what you don't, then spend your effort only on the first part.",
    source: "Idea from Stoic philosophy",
    verbatim: false,
    styles: ["plain", "philosophy"],
    themes: ["steady", "courage"],
    energy: ["low", "med", "high"],
  },

  // ---------------- Meaning and psychology ----------------
  {
    text: "When we are no longer able to change a situation, we are challenged to change ourselves.",
    source: "Viktor Frankl, Man's Search for Meaning",
    verbatim: true,
    styles: ["quote", "philosophy"],
    themes: ["startagain", "courage"],
    energy: ["low", "med"],
  },
  {
    text: "Everything can be taken from a man but one thing: the last of the human freedoms — to choose one's attitude in any given set of circumstances.",
    source: "Viktor Frankl, Man's Search for Meaning",
    verbatim: true,
    styles: ["quote", "philosophy"],
    themes: ["courage", "hope"],
    energy: ["low", "med", "high"],
  },
  {
    text: "William James argued that action often comes before feeling — move first, and the mood tends to follow.",
    source: "Idea from William James",
    verbatim: false,
    styles: ["plain", "science", "philosophy"],
    themes: ["startagain", "courage"],
    energy: ["med", "high"],
  },
  {
    text: "Attention is a choice: what you keep looking at is largely what your hour becomes.",
    source: "Idea from William James",
    verbatim: false,
    styles: ["plain", "philosophy"],
    themes: ["steady", "still"],
    energy: ["low", "med"],
  },

  // ---------------- Writers and thinkers ----------------
  {
    text: "If you don't like something, change it. If you can't change it, change your attitude.",
    source: "Maya Angelou",
    verbatim: true,
    styles: ["quote"],
    themes: ["courage", "startagain"],
    energy: ["low", "med", "high"],
  },
  {
    text: "Nothing will work unless you do.",
    source: "Maya Angelou",
    verbatim: true,
    styles: ["quote"],
    themes: ["courage", "making"],
    energy: ["med", "high"],
  },
  {
    text: "Let everything happen to you: beauty and terror. Just keep going. No feeling is final.",
    source: "Rainer Maria Rilke",
    verbatim: true,
    styles: ["quote"],
    themes: ["hope", "steady"],
    energy: ["low", "med"],
  },
  {
    text: "It's not what you look at that matters, it's what you see.",
    source: "Henry David Thoreau",
    verbatim: true,
    styles: ["quote"],
    themes: ["outdoors", "gratitude"],
    energy: ["low", "med"],
  },
  {
    text: "No one is useless in this world who lightens the burden of another.",
    source: "Charles Dickens",
    verbatim: true,
    styles: ["quote"],
    themes: ["serving", "notalone"],
    energy: ["low", "med", "high"],
  },
  {
    text: "In every walk with nature one receives far more than he seeks.",
    source: "John Muir",
    verbatim: true,
    styles: ["quote"],
    themes: ["outdoors", "gratitude"],
    energy: ["med", "high"],
  },
  {
    text: "We are made of star stuff.",
    source: "Carl Sagan, Cosmos",
    verbatim: true,
    styles: ["quote", "science"],
    themes: ["hope", "outdoors"],
    energy: ["low", "med"],
  },
  {
    text: "For small creatures such as we the vastness is bearable only through love.",
    source: "Carl Sagan, Contact",
    verbatim: true,
    styles: ["quote"],
    themes: ["notalone", "hope"],
    energy: ["low", "med"],
  },

  // ---------------- Science-based, plainly stated ----------------
  {
    text: "Breathing out longer than you breathe in shifts the body toward calm within a couple of minutes.",
    source: "Idea from breathing research",
    verbatim: false,
    styles: ["science", "plain"],
    themes: ["still", "steady"],
    energy: ["low", "med"],
  },
  {
    text: "Putting a feeling into plain words tends to lower how strong it feels.",
    source: "Idea from affect-labeling research",
    verbatim: false,
    styles: ["science", "plain"],
    themes: ["still", "steady"],
    energy: ["low", "med"],
  },
  {
    text: "Cold water on the face slows the heart rate — a fast physical reset.",
    source: "Idea from dive-reflex research",
    verbatim: false,
    styles: ["science", "plain"],
    themes: ["still", "startagain"],
    energy: ["low", "med", "high"],
  },
  {
    text: "Cravings rise, peak and fade like a wave, usually inside about twenty minutes.",
    source: "Idea from urge-surfing research",
    verbatim: false,
    styles: ["science", "plain"],
    themes: ["steady", "courage"],
    energy: ["low", "med", "high"],
  },
  {
    text: "A brisk ten-minute walk can lift mood for a couple of hours afterwards.",
    source: "Idea from exercise research",
    verbatim: false,
    styles: ["science", "plain"],
    themes: ["outdoors", "startagain"],
    energy: ["med", "high"],
  },
  {
    text: "Changing rooms changes cues — the same urge is weaker in a different space.",
    source: "Idea from cue-exposure research",
    verbatim: false,
    styles: ["science", "plain"],
    themes: ["startagain", "steady"],
    energy: ["low", "med", "high"],
  },
  {
    text: "Doing something with your hands takes up the same mental space a craving needs.",
    source: "Idea from attention research",
    verbatim: false,
    styles: ["science", "plain"],
    themes: ["making", "still"],
    energy: ["low", "med"],
  },
  {
    text: "Helping one person reliably lifts your own mood more than doing something for yourself.",
    source: "Idea from wellbeing research",
    verbatim: false,
    styles: ["science", "plain"],
    themes: ["serving", "notalone"],
    energy: ["med", "high"],
  },
  {
    text: "Naming three things you can see, hear and touch pulls attention out of the loop in your head.",
    source: "Idea from grounding practice",
    verbatim: false,
    styles: ["science", "plain"],
    themes: ["still", "steady"],
    energy: ["low", "med"],
  },
  {
    text: "Daylight early in the day steadies sleep and mood better than anything on a screen.",
    source: "Idea from circadian research",
    verbatim: false,
    styles: ["science", "plain"],
    themes: ["outdoors", "hope"],
    energy: ["med", "high"],
  },
];

/** Secular intent -> themes that fit it. */
export const secularIntentThemes: Record<string, SecularTheme[]> = {
  "encourage me": ["courage", "hope", "steady", "notalone", "startagain"],
  "help me reset": ["still", "steady", "startagain"],
  "give me something to do": ["making", "outdoors", "serving", "gratitude"],
};

/** The feeling they picked -> themes that meet it. */
export const secularMomentThemes: Record<string, SecularTheme[]> = {
  craving: ["steady", "courage", "still", "startagain"],
  anxiety: ["still", "steady", "notalone", "hope"],
  loneliness: ["notalone", "serving", "hope"],
  anger: ["still", "steady", "serving"],
  celebration: ["gratitude", "outdoors", "making", "serving"],
};

export type SecularCandidate = { text: string; source: string };

/** Small candidate set for the AI to choose from — wording always comes from here. */
export function pickSecularCandidates(opts: {
  intent: string | null;
  moment?: string | null;
  energy: string;
  style?: string | null;
  limit?: number;
}): SecularCandidate[] {
  const themes = secularIntentThemes[opts.intent ?? ""] ?? [];
  const nowThemes = secularMomentThemes[opts.moment ?? ""] ?? [];
  const energy = (["low", "med", "high"] as const).includes(
    opts.energy as SecularEnergy,
  )
    ? (opts.energy as SecularEnergy)
    : "med";
  const style = (opts.style ?? "quote") as SecularStyle;

  return secularLines
    .map((s) => {
      let score = 0;
      if (themes.some((t) => s.themes.includes(t))) score += 2;
      if (nowThemes.some((t) => s.themes.includes(t))) score += 4;
      if (s.energy.includes(energy)) score += 2;
      if (s.styles.includes(style)) score += 4;
      return { s, score: score + Math.random() };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, opts.limit ?? 6)
    .map(({ s }) => ({ text: s.text, source: s.source }));
}

const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, "");

/** Exact stored wording for a source the model returned, or null. */
export function findSecularBySource(
  source: string | null,
  candidates: SecularCandidate[],
): SecularCandidate | null {
  if (!source) return null;
  const key = norm(source);
  return (
    candidates.find((c) => norm(c.source) === key) ??
    candidates.find((c) => norm(c.source).includes(key) || key.includes(norm(c.source))) ??
    null
  );
}

/** True only for exact wording; summaries are never shown in quotation marks. */
export function isVerbatimSource(source: string | null): boolean {
  if (!source) return false;
  const key = norm(source);
  return secularLines.some((s) => s.verbatim && norm(s.source) === key);
}
