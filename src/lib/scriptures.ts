/**
 * Vetted, hand-checked passages used by the spiritual lane.
 * Only passages in this list are ever shown; the AI may choose among a
 * filtered candidate set, but the wording always comes from here.
 * Uplift only — nothing about judgment, wrath, punishment or shame.
 */

export type ScriptureTheme =
  | "steady"
  | "courage"
  | "still"
  | "hope"
  | "gratitude"
  | "creation"
  | "making"
  | "serving"
  | "notalone"
  | "startagain";

export type ScriptureEnergy = "low" | "med" | "high";

export type Scripture = {
  tradition: string;
  text: string;
  source: string;
  themes: ScriptureTheme[];
  energy: ScriptureEnergy[];
  /** Narrative / parable style, preferred when reading style is "story". */
  narrative?: boolean;
};

export const scriptures: Scripture[] = [
  // ---------------- Christian ----------------
  {
    tradition: "Christian",
    text: "Be still, and know that I am God.",
    source: "Psalm 46:10",
    themes: ["still", "steady"],
    energy: ["low"],
  },
  {
    tradition: "Christian",
    text: "The Lord is my shepherd; I shall not want. He makes me lie down in green pastures.",
    source: "Psalm 23:1-2",
    themes: ["steady", "notalone", "still"],
    energy: ["low", "med"],
  },
  {
    tradition: "Christian",
    text: "Be strong and courageous. Do not be afraid; the Lord your God goes with you.",
    source: "Deuteronomy 31:6",
    themes: ["courage", "notalone"],
    energy: ["low", "med", "high"],
  },
  {
    tradition: "Christian",
    text: "Those who hope in the Lord will renew their strength. They will run and not grow weary.",
    source: "Isaiah 40:31",
    themes: ["hope", "courage"],
    energy: ["med", "high"],
  },
  {
    tradition: "Christian",
    text: "His mercies are new every morning.",
    source: "Lamentations 3:22-23",
    themes: ["startagain", "hope"],
    energy: ["low", "med"],
  },
  {
    tradition: "Christian",
    text: "The heavens declare the glory of God; the skies proclaim the work of his hands.",
    source: "Psalm 19:1",
    themes: ["creation", "gratitude"],
    energy: ["med", "high"],
  },
  {
    tradition: "Christian",
    text: "I can do all this through him who gives me strength.",
    source: "Philippians 4:13",
    themes: ["courage", "steady"],
    energy: ["med", "high"],
  },
  {
    tradition: "Christian",
    text: "Do not be anxious about anything, but in every situation, by prayer, present your requests to God.",
    source: "Philippians 4:6",
    themes: ["still", "steady"],
    energy: ["low"],
  },
  {
    tradition: "Christian",
    text: "Give thanks in all circumstances.",
    source: "1 Thessalonians 5:18",
    themes: ["gratitude"],
    energy: ["low", "med"],
  },
  {
    tradition: "Christian",
    text: "Carry each other's burdens.",
    source: "Galatians 6:2",
    themes: ["serving", "notalone"],
    energy: ["med", "high"],
  },
  {
    tradition: "Christian",
    text: "Whatever you did for one of the least of these brothers and sisters of mine, you did for me.",
    source: "Matthew 25:40",
    themes: ["serving"],
    energy: ["med", "high"],
    narrative: true,
  },
  {
    tradition: "Christian",
    text: "A Samaritan traveler saw the wounded man, took pity on him, and cared for him.",
    source: "Luke 10:33-34, the Good Samaritan",
    themes: ["serving", "notalone"],
    energy: ["med", "high"],
    narrative: true,
  },
  {
    tradition: "Christian",
    text: "Consider the lilies of the field, how they grow; they neither toil nor spin.",
    source: "Matthew 6:28",
    themes: ["creation", "still"],
    energy: ["low", "med"],
    narrative: true,
  },
  {
    tradition: "Christian",
    text: "We are God's handiwork, created to do good works.",
    source: "Ephesians 2:10",
    themes: ["making", "serving"],
    energy: ["low", "med"],
  },
  {
    tradition: "Christian",
    text: "Come to me, all you who are weary and burdened, and I will give you rest.",
    source: "Matthew 11:28",
    themes: ["steady", "still", "notalone"],
    energy: ["low"],
  },
  {
    tradition: "Christian",
    text: "This is the day the Lord has made; let us rejoice and be glad in it.",
    source: "Psalm 118:24",
    themes: ["gratitude", "startagain"],
    energy: ["med", "high"],
  },

  // ---------------- Catholic ----------------
  {
    tradition: "Catholic",
    text: "Be still, and know that I am God.",
    source: "Psalm 46:10",
    themes: ["still", "steady"],
    energy: ["low"],
  },
  {
    tradition: "Catholic",
    text: "The Lord is my shepherd; there is nothing I shall want.",
    source: "Psalm 23:1",
    themes: ["steady", "notalone"],
    energy: ["low", "med"],
  },
  {
    tradition: "Catholic",
    text: "My soul magnifies the Lord, and my spirit rejoices in God my Savior.",
    source: "Luke 1:46-47, the Magnificat",
    themes: ["gratitude", "hope"],
    energy: ["low", "med"],
  },
  {
    tradition: "Catholic",
    text: "Lord, make me an instrument of your peace.",
    source: "Prayer of Saint Francis",
    themes: ["serving", "steady"],
    energy: ["low", "med", "high"],
  },
  {
    tradition: "Catholic",
    text: "Let nothing disturb you. Whoever has God lacks nothing.",
    source: "Saint Teresa of Ávila",
    themes: ["steady", "still"],
    energy: ["low"],
  },
  {
    tradition: "Catholic",
    text: "Find God in all things.",
    source: "Saint Ignatius of Loyola",
    themes: ["creation", "gratitude"],
    energy: ["med", "high"],
  },
  {
    tradition: "Catholic",
    text: "Do small things with great love.",
    source: "Saint Teresa of Calcutta",
    themes: ["serving", "making"],
    energy: ["low", "med"],
  },
  {
    tradition: "Catholic",
    text: "Praise be to you, my Lord, through Brother Sun and Sister Moon.",
    source: "Saint Francis, Canticle of the Creatures",
    themes: ["creation", "gratitude"],
    energy: ["med", "high"],
  },
  {
    tradition: "Catholic",
    text: "Whatever you did for one of the least of these, you did for me.",
    source: "Matthew 25:40",
    themes: ["serving"],
    energy: ["med", "high"],
    narrative: true,
  },
  {
    tradition: "Catholic",
    text: "His mercies are new every morning.",
    source: "Lamentations 3:22-23",
    themes: ["startagain", "hope"],
    energy: ["low", "med"],
  },
  {
    tradition: "Catholic",
    text: "Consider the lilies of the field, how they grow.",
    source: "Matthew 6:28",
    themes: ["creation", "still"],
    energy: ["low", "med"],
    narrative: true,
  },
  {
    tradition: "Catholic",
    text: "Be strong and courageous; the Lord your God goes with you.",
    source: "Deuteronomy 31:6",
    themes: ["courage", "notalone"],
    energy: ["low", "med", "high"],
  },
  {
    tradition: "Catholic",
    text: "Come to me, all you who labor, and I will give you rest.",
    source: "Matthew 11:28",
    themes: ["still", "steady"],
    energy: ["low"],
  },

  // ---------------- Jewish ----------------
  {
    tradition: "Jewish",
    text: "It is not your duty to finish the work, but neither are you free to desist from it.",
    source: "Pirkei Avot 2:16",
    themes: ["courage", "serving", "startagain"],
    energy: ["low", "med", "high"],
  },
  {
    tradition: "Jewish",
    text: "Who is strong? The one who masters their own impulse.",
    source: "Pirkei Avot 4:1",
    themes: ["courage", "steady"],
    energy: ["low", "med"],
  },
  {
    tradition: "Jewish",
    text: "Who is rich? The one who is happy with their portion.",
    source: "Pirkei Avot 4:1",
    themes: ["gratitude"],
    energy: ["low", "med"],
  },
  {
    tradition: "Jewish",
    text: "Be still before the Lord and wait patiently.",
    source: "Psalm 37:7",
    themes: ["still", "steady"],
    energy: ["low"],
  },
  {
    tradition: "Jewish",
    text: "I lift up my eyes to the mountains — where does my help come from?",
    source: "Psalm 121:1",
    themes: ["creation", "hope", "notalone"],
    energy: ["med", "high"],
  },
  {
    tradition: "Jewish",
    text: "Do justly, love mercy, and walk humbly.",
    source: "Micah 6:8",
    themes: ["serving", "steady"],
    energy: ["med", "high"],
  },
  {
    tradition: "Jewish",
    text: "Give thanks to the Lord, for he is good; his kindness endures forever.",
    source: "Psalm 118:1",
    themes: ["gratitude"],
    energy: ["low", "med"],
  },
  {
    tradition: "Jewish",
    text: "The whole world is a very narrow bridge; the main thing is not to be afraid.",
    source: "Rabbi Nachman of Breslov",
    themes: ["courage", "hope"],
    energy: ["low", "med", "high"],
  },
  {
    tradition: "Jewish",
    text: "Whoever saves a single life, it is as if they saved an entire world.",
    source: "Mishnah Sanhedrin 4:5",
    themes: ["serving", "notalone"],
    energy: ["med", "high"],
  },
  {
    tradition: "Jewish",
    text: "Choose life, so that you and your children may live.",
    source: "Deuteronomy 30:19",
    themes: ["startagain", "hope"],
    energy: ["low", "med", "high"],
  },
  {
    tradition: "Jewish",
    text: "The heavens declare the glory of God; the skies tell of the work of his hands.",
    source: "Psalm 19:1",
    themes: ["creation", "gratitude"],
    energy: ["med", "high"],
  },
  {
    tradition: "Jewish",
    text: "Bezalel was filled with skill, ability and knowledge in every kind of craft.",
    source: "Exodus 35:31",
    themes: ["making"],
    energy: ["low", "med"],
    narrative: true,
  },
  {
    tradition: "Jewish",
    text: "In the place where there is no one, strive to be someone.",
    source: "Pirkei Avot 2:5",
    themes: ["courage", "serving"],
    energy: ["med", "high"],
  },

  // ---------------- Muslim ----------------
  {
    tradition: "Muslim",
    text: "Verily, in the remembrance of God do hearts find rest.",
    source: "Quran 13:28",
    themes: ["still", "steady"],
    energy: ["low"],
  },
  {
    tradition: "Muslim",
    text: "For indeed, with hardship comes ease. Indeed, with hardship comes ease.",
    source: "Quran 94:5-6",
    themes: ["hope", "steady"],
    energy: ["low", "med"],
  },
  {
    tradition: "Muslim",
    text: "God does not burden a soul beyond what it can bear.",
    source: "Quran 2:286",
    themes: ["courage", "steady"],
    energy: ["low", "med"],
  },
  {
    tradition: "Muslim",
    text: "If you are grateful, I will surely increase you.",
    source: "Quran 14:7",
    themes: ["gratitude"],
    energy: ["low", "med"],
  },
  {
    tradition: "Muslim",
    text: "In the creation of the heavens and the earth, and the alternation of night and day, are signs for those who reflect.",
    source: "Quran 3:190",
    themes: ["creation", "gratitude"],
    energy: ["med", "high"],
  },
  {
    tradition: "Muslim",
    text: "The most beloved deeds to God are those done consistently, even if small.",
    source: "Hadith, Sahih al-Bukhari",
    themes: ["startagain", "steady"],
    energy: ["low", "med"],
  },
  {
    tradition: "Muslim",
    text: "The best of people are those most beneficial to others.",
    source: "Hadith, reported by al-Tabarani",
    themes: ["serving"],
    energy: ["med", "high"],
  },
  {
    tradition: "Muslim",
    text: "Removing something harmful from the road is charity.",
    source: "Hadith, Sahih Muslim",
    themes: ["serving", "making"],
    energy: ["med", "high"],
  },
  {
    tradition: "Muslim",
    text: "Do not despair of the mercy of God.",
    source: "Quran 39:53",
    themes: ["hope", "startagain"],
    energy: ["low", "med"],
  },
  {
    tradition: "Muslim",
    text: "Whoever walks a path seeking knowledge, God makes easy for them a path to paradise.",
    source: "Hadith, Sunan al-Tirmidhi",
    themes: ["making", "hope"],
    energy: ["low", "med", "high"],
  },
  {
    tradition: "Muslim",
    text: "Your smile for your brother is charity.",
    source: "Hadith, Sunan al-Tirmidhi",
    themes: ["serving", "notalone"],
    energy: ["low", "med"],
  },
  {
    tradition: "Muslim",
    text: "And He it is who sends down rain, and brings forth thereby gardens of delight.",
    source: "Quran 27:60",
    themes: ["creation", "gratitude"],
    energy: ["med", "high"],
  },

  // ---------------- Buddhist ----------------
  {
    tradition: "Buddhist",
    text: "All that we are is the result of what we have thought.",
    source: "Dhammapada 1",
    themes: ["steady", "still"],
    energy: ["low"],
  },
  {
    tradition: "Buddhist",
    text: "Do not dwell in the past, do not dream of the future; concentrate the mind on the present moment.",
    source: "Attributed to the Buddha",
    themes: ["still", "steady"],
    energy: ["low", "med"],
  },
  {
    tradition: "Buddhist",
    text: "Drop by drop is the water pot filled.",
    source: "Dhammapada 122",
    themes: ["startagain", "steady"],
    energy: ["low", "med"],
  },
  {
    tradition: "Buddhist",
    text: "Radiate boundless love towards the entire world.",
    source: "Metta Sutta",
    themes: ["serving", "notalone"],
    energy: ["low", "med"],
  },
  {
    tradition: "Buddhist",
    text: "Better than a thousand hollow words is one word that brings peace.",
    source: "Dhammapada 100",
    themes: ["still", "serving"],
    energy: ["low", "med"],
  },
  {
    tradition: "Buddhist",
    text: "Just as a solid rock is not shaken by the storm, the wise are not shaken by praise or blame.",
    source: "Dhammapada 81",
    themes: ["courage", "steady"],
    energy: ["low", "med", "high"],
  },
  {
    tradition: "Buddhist",
    text: "Walking, the monk knows he is walking.",
    source: "Satipatthana Sutta",
    themes: ["creation", "still"],
    energy: ["med", "high"],
  },
  {
    tradition: "Buddhist",
    text: "Health is the greatest gift, contentment the greatest wealth.",
    source: "Dhammapada 204",
    themes: ["gratitude"],
    energy: ["low", "med"],
  },
  {
    tradition: "Buddhist",
    text: "Let one not neglect one's own welfare for another's, however great.",
    source: "Dhammapada 166",
    themes: ["steady", "startagain"],
    energy: ["low", "med"],
  },
  {
    tradition: "Buddhist",
    text: "As a bee gathers nectar and departs without harming the flower, so let the sage move through the village.",
    source: "Dhammapada 49",
    themes: ["creation", "making"],
    energy: ["med", "high"],
    narrative: true,
  },
  {
    tradition: "Buddhist",
    text: "Hatred is never appeased by hatred; by love alone is it appeased.",
    source: "Dhammapada 5",
    themes: ["serving", "notalone"],
    energy: ["low", "med"],
  },
  {
    tradition: "Buddhist",
    text: "You yourself must strive; the Buddhas only point the way.",
    source: "Dhammapada 276",
    themes: ["courage", "startagain"],
    energy: ["med", "high"],
  },

  // ------- Spiritual, not religious (no God language) -------
  {
    tradition: "Spiritual, not religious",
    text: "The wound is the place where the light enters you.",
    source: "Rumi",
    themes: ["hope", "startagain"],
    energy: ["low", "med"],
  },
  {
    tradition: "Spiritual, not religious",
    text: "Tell me, what is it you plan to do with your one wild and precious life?",
    source: "Mary Oliver, The Summer Day",
    themes: ["courage", "startagain"],
    energy: ["med", "high"],
  },
  {
    tradition: "Spiritual, not religious",
    text: "Instructions for living a life: Pay attention. Be astonished. Tell about it.",
    source: "Mary Oliver, Sometimes",
    themes: ["gratitude", "making"],
    energy: ["low", "med"],
  },
  {
    tradition: "Spiritual, not religious",
    text: "I went to the woods because I wished to live deliberately.",
    source: "Henry David Thoreau, Walden",
    themes: ["creation", "still"],
    energy: ["med", "high"],
  },
  {
    tradition: "Spiritual, not religious",
    text: "You have power over your mind — not outside events. Realize this, and you will find strength.",
    source: "Marcus Aurelius, Meditations",
    themes: ["steady", "courage"],
    energy: ["low", "med"],
  },
  {
    tradition: "Spiritual, not religious",
    text: "Keep your face always toward the sunshine and shadows will fall behind you.",
    source: "Walt Whitman",
    themes: ["hope", "creation"],
    energy: ["med", "high"],
  },
  {
    tradition: "Spiritual, not religious",
    text: "Adopt the pace of nature: her secret is patience.",
    source: "Ralph Waldo Emerson",
    themes: ["still", "steady"],
    energy: ["low", "med"],
  },
  {
    tradition: "Spiritual, not religious",
    text: "In every walk with nature one receives far more than he seeks.",
    source: "John Muir",
    themes: ["creation", "gratitude"],
    energy: ["med", "high"],
  },
  {
    tradition: "Spiritual, not religious",
    text: "No one is useless in this world who lightens the burden of another.",
    source: "Charles Dickens",
    themes: ["serving", "notalone"],
    energy: ["low", "med", "high"],
  },
  {
    tradition: "Spiritual, not religious",
    text: "What lies behind us and what lies before us are tiny matters compared to what lies within us.",
    source: "Ralph Waldo Emerson",
    themes: ["courage", "steady"],
    energy: ["low", "med", "high"],
  },
  {
    tradition: "Spiritual, not religious",
    text: "Every moment is a fresh beginning.",
    source: "T. S. Eliot",
    themes: ["startagain", "hope"],
    energy: ["low", "med"],
  },
  {
    tradition: "Spiritual, not religious",
    text: "The hands want to see, the eyes want to caress.",
    source: "Johann Wolfgang von Goethe",
    themes: ["making"],
    energy: ["low", "med"],
  },
];

/** Intent (from SpiritualFlow) -> the themes that fit that moment. */
export const intentThemes: Record<string, ScriptureTheme[]> = {
  encouragement: ["steady", "courage", "hope", "notalone", "startagain"],
  "prayer or reflection": ["still", "steady", "gratitude", "notalone"],
  "spiritual guidance": ["steady", "startagain", "courage", "hope", "serving"],
  "a faith-based activity": ["creation", "making", "serving", "gratitude"],
};

/** The moment the user is in right now -> themes that meet it. */
export const momentThemes: Record<string, ScriptureTheme[]> = {
  craving: ["steady", "courage", "still", "startagain"],
  anxiety: ["still", "steady", "notalone", "hope"],
  loneliness: ["notalone", "serving", "hope"],
  anger: ["still", "steady", "serving"],
  celebration: ["gratitude", "creation", "making", "serving"],
};

export type ScriptureCandidate = { text: string; source: string };

/**
 * Pick a small candidate set for the AI to choose from.
 * Filters by tradition, moment themes and energy, then prefers narrative
 * entries when the user reads in "story" style.
 */
export function pickScriptureCandidates(opts: {
  tradition: string | null;
  intent: string | null;
  moment?: string | null;
  energy: string;
  readingStyle?: string | null;
  limit?: number;
}): ScriptureCandidate[] {
  const tradition = opts.tradition ?? "";
  if (!tradition || tradition === "Other") return [];

  const pool = scriptures.filter((s) => s.tradition === tradition);
  if (!pool.length) return [];

  const themes = intentThemes[opts.intent ?? ""] ?? [];
  const nowThemes = momentThemes[opts.moment ?? ""] ?? [];
  const energy = (["low", "med", "high"] as const).includes(
    opts.energy as ScriptureEnergy,
  )
    ? (opts.energy as ScriptureEnergy)
    : "med";

  const scored = pool
    .map((s) => {
      let score = 0;
      if (themes.some((t) => s.themes.includes(t))) score += 2;
      if (nowThemes.some((t) => s.themes.includes(t))) score += 4;
      if (s.energy.includes(energy)) score += 2;
      if (opts.readingStyle === "story" && s.narrative) score += 3;
      return { s, score: score + Math.random() };
    })
    .sort((a, b) => b.score - a.score);

  return scored
    .slice(0, opts.limit ?? 6)
    .map(({ s }) => ({ text: s.text, source: s.source }));
}

/** Exact stored wording for a source the model returned, or null. */
export function findScriptureBySource(
  source: string | null,
  candidates: ScriptureCandidate[],
): ScriptureCandidate | null {
  if (!source) return null;
  const norm = (v: string) => v.toLowerCase().replace(/[^a-z0-9:]/g, "");
  const key = norm(source);
  return (
    candidates.find((c) => norm(c.source) === key) ??
    candidates.find((c) => norm(c.source).includes(key) || key.includes(norm(c.source))) ??
    null
  );
}
