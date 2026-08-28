import { createServerFn } from "@tanstack/react-start";
import { NoObjectGeneratedError, Output, streamText } from "ai";
import { z } from "zod";

const cats = [
  "drink",
  "outside",
  "quiet",
  "creative",
  "social",
  "move",
  "gameday",
  "faith",
] as const;

const Input = z.object({
  mood: z.string(),
  energy: z.string(),
  body: z.string(),
  minutes: z.number(),
  budget: z.string(),
  social: z.string(),
  mobility: z.string(),
  spiritual: z.boolean(),
  triggers: z.array(z.string().max(40)).max(8),
  interests: z.array(z.string()).default([]),
  liked: z.array(z.string()),
  rejected: z.array(z.string()),
  cat: z.string().nullable(),
  place: z.string().nullable().default(null),
  urge: z.string().nullable().default(null),
  alcoholNear: z.string().nullable().default(null),
  supportTone: z.string().nullable().default(null),
  faithTradition: z.string().nullable().default(null),
  faithIntent: z.string().nullable().default(null),
  readingStyle: z.string().nullable().default(null),
  faithMoment: z.string().nullable().default(null),
  /** NOT SPIRITUAL path: one of "encourage me" | "help me reset" | "give me something to do". */
  secularIntent: z.string().nullable().default(null),
  /** NOT SPIRITUAL path: "quote" | "plain" | "science" | "philosophy". */
  secularStyle: z.string().nullable().default(null),
  // Kept short on purpose: only a few words are ever needed for service ideas.
  cause: z.string().max(60).nullable().default(null),
});


const Schema = z.object({
  adventures: z.array(
    z.object({
      title: z.string(),
      why: z.string(),
      firstStep: z.string(),
      steps: z.array(z.string()),
      cat: z.enum(cats),
      minutes: z.number(),
      // true = a bigger outing to book or plan soon, not something to do this minute.
      planAhead: z.boolean().nullable(),
      quote: z.string().nullable(),
      quoteSource: z.string().nullable(),
    }),
  ),
});

const sourceRule: Record<string, string> = {
  Christian:
    "Use the Bible (Psalms, Proverbs, Gospels, Epistles). Cite book chapter:verse.",
  Catholic:
    "Use the Bible, and occasionally a well-known saint or line of liturgy. Cite book chapter:verse, or the saint's name.",
  Jewish:
    "Use the Tanakh (Torah, Psalms, Proverbs) or Pirkei Avot. Cite the book and chapter:verse.",
  Muslim:
    "Use the Quran or a well-known authentic hadith. Cite surah:ayah, or the hadith collection.",
  Buddhist:
    "Use the Dhammapada or a well-known sutta. Cite the text and verse number.",
  "Spiritual, not religious":
    "No religious scripture. Use a short line of well-known poetry, nature writing or universal wisdom, with the author named. No God language.",
  Other: "Do not include any quote. Set quote and quoteSource to null.",
};

const readingRule: Record<string, string> = {
  verse: "Reading style: ONE short verse or line only (max 20 words). No commentary beyond the single `why` line.",
  story:
    "Reading style: use a widely known story or parable from their tradition. Name it in quoteSource and compress it to one or two clear lines.",
  plain:
    "Reading style: plain modern everyday language. Avoid thee/thou and archaic phrasing; still cite the source accurately.",
  poetic:
    "Reading style: lyrical, contemplative lines (psalms, poetry, imagery). Keep it short and beautiful, still correctly attributed.",
};

const energyRule: Record<string, string> = {
  low: "Low energy: still, seated or barely moving. Candle, breath prayer, journaling, gratitude list, listening.",
  med: "Medium energy: a slow walk, sketching, tidying something for someone, a short errand of kindness.",
  high: "High energy: hike, sunrise walk, camping prep, trail time, physical service or building something.",
};

const bodyRule: Record<string, string> = {
  seated: "Can be done sitting down. No standing, no stairs, no gear, no stamina needed.",
  light: "Gentle movement only: short walk, standing, hands busy. No sweat required.",
  athletic: "Physical is welcome: sweat, distance, effort. Still make it fun, not a chore.",
};

export const generateAdventures = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => Input.parse(input))
  .handler(async ({ data }) => {
    const key = process.env["LOVABLE_API_KEY"];
    if (!key) return { adventures: [], error: "unavailable" as const };

    const { createLovableAiGatewayProvider } = await import("./ai-gateway.server");
    const gateway = createLovableAiGatewayProvider(key, undefined, {
      structuredOutputs: true,
    });

    const { pickScriptureCandidates, findScriptureBySource } = await import("./scriptures");
    const { pickSecularCandidates, findSecularBySource } = await import("./secular-quotes");
    const candidates = data.faithIntent
      ? pickScriptureCandidates({
          tradition: data.faithTradition,
          intent: data.faithIntent,
          moment: data.faithMoment,
          energy: data.energy,
          readingStyle: data.readingStyle,
        })
      : data.secularIntent
        ? pickSecularCandidates({
            intent: data.secularIntent,
            moment: data.faithMoment,
            energy: data.energy,
            style: data.secularStyle,
          })
        : [];

    const system = [
      "You suggest real, genuinely fun things an adult can do instead of drinking alcohol right now.",
      "Tone: supportive, calm, modern, direct, never preachy, never judgmental, never clinical.",
      "VOICE: short sentences, present tense, right now. Talk about this hour only — never forever,",
      "never a journey, never streaks or day counts, never 'keep going' pep talk.",

      "The bar for every idea is: 'damn, that actually sounds fun.' Never homework, never a coping worksheet.",
      "",
      "PULL FROM THE REAL WORLD. Draw across these lanes, not just quiet indoor filler:",
      "- Low energy: movies, series, gaming, jazz or gothic or metal records, podcasts, cooking, drawing, museums, photography, writing, voice-over, stand-up comedy.",
      "- Creative: painting, pottery, filmmaking, photo walks, acting, improv, dancing, making beats, karaoke, poetry, fashion, thrifting, crafts, building something.",
      "- Social: bowling, roller or ice skating, arcades, escape rooms, trivia night, comedy shows, live music, a class, a game, sporting events, community and volunteer events.",
      "- Active: walking, running, hiking, swimming, cycling, basketball, tennis, pickleball, gym, boxing, yoga, dance, rock climbing.",
      "- Adventure: go-karts, horseback riding, kayaking, paddleboarding, zip lining, indoor skydiving, licensed skydiving, skiing, snowboarding, adventure parks, batting cages, driving range.",
      "",
      "Rules:",
      "- Never mention alcohol, bars, drinking, sobriety statistics, relapse or willpower.",
      "- Never suggest non-alcoholic beer, wine or spirits, or anything that mimics a drink ritual.",
      "- BANNED: childish or busywork filler. No scavenger hunts, no 'find three pine cones', no counting objects,",
      "  no organizing a drawer, no rating your feelings, no gratitude lists, no worksheets, no breathing drills as a whole idea.",
      "- Be specific and vivid. 'Go for a walk' is weak; 'Night walk with headphones' is good.",
      "- Most ideas must fit the stated time exactly and be startable right now, from where they are.",
      "- planAhead: set true for at most 1 or 2 of the 5 ideas — a bigger outing worth booking soon",
      "  (climbing gym, kayaking, comedy show, go-karts, a class). For those, minutes may exceed the stated time,",
      "  and firstStep must be the booking or checking action they can do in the next minute.",
      "  Every other idea has planAhead false and fits the time and body level exactly.",
      "- Never invent a specific business, event, price, address, phone number or opening hours. Describe the kind of place, never a named one.",
      "- Respect their triggers: avoid settings tied to them, and avoid alcohol-centered venues.",
      "- title: 2-4 plain everyday words, under 26 characters, and it must say what you actually DO.",
      "  Good titles: 'Night walk, headphones', 'Hit the batting cage', 'Cook one new dish', 'Sketch what you see', 'Call one friend'.",
      "  Never use these words in a title: meditation, mindfulness, ritual, practice, protocol, sequence, reflection,",
      "  contemplation, gratitude, greenery, sensory, immersion, journey, experience, session, exercise.",
      "  Never stack nouns together. Start with a simple verb whenever you can.",
      "- why: one short plain sentence, under 12 easy words. No therapy or clinical language, no big words.",
      "- firstStep: one concrete action in plain words.",
      "- steps: exactly 3 very short imperative steps (max 9 words each) that walk through the idea in order.",
      "- Build ideas around their stated interests and what they liked before. If they gave no interests,",
      "  deliberately spread the 5 ideas across different lanes (one low-key, one creative, one social, one active, one adventurous).",
      "- At least one of the 5 must be a standout outing from the social or adventure lanes (live music, comedy, museum, class, skating, bowling, arcade, escape room, climbing, kayaking, go-karts, horseback riding) that fits their body level and budget.",
      "- Frame ideas as discoveries worth telling someone about, never as coping exercises.",
      "- Return exactly 5 ideas, all different from each other, and different from anything they already saw.",
    ].join("\n");

    const prompt = [
      `Time available: ${data.minutes} minutes.`,
      `Energy right now: ${data.energy}. Mood: ${data.mood}.`,
      `Body and movement: ${data.body}. ${bodyRule[data.body] ?? ""}`,
      `Alone or with people: ${data.social}. Mobility: ${data.mobility}. Budget: ${data.budget}.`,
      data.spiritual
        ? "Faith matters to them; one idea may be quietly spiritual."
        : "Not spiritual; no faith or prayer ideas.",
      data.triggers.length ? `Common triggers, avoid these settings: ${data.triggers.join(", ")}.` : "",
      data.interests.length ? `Things they are into: ${data.interests.join(", ")}. Lean into these.` : "",
      data.cat ? `They chose this kind of thing: ${data.cat}. Stay in that lane.` : "",
      data.place ? `Where they are right now: ${data.place}. Ideas must work in that exact place.` : "",
      data.urge ? `How strong the urge is: ${data.urge}. Stronger urge means simpler, faster, more absorbing ideas.` : "",
      data.alcoholNear
        ? `Alcohol proximity: ${data.alcoholNear}. If it is close or offered, prefer ideas that move them away from it.`
        : "",
      data.supportTone ? `Tone they asked for: ${data.supportTone}. Match it.` : "",
      data.faithIntent
        ? [
            "SPIRITUAL REQUEST. Every idea must be faith, reflection or service based.",
            `Faith background: ${data.faithTradition || "spiritual but not religious"}. Respect it, never convert or preach.`,
            `What they need: ${data.faithIntent}.`,
            data.faithMoment
              ? `RIGHT NOW they feel: ${data.faithMoment}. Speak to that exact feeling in the \`why\` line, and make the activity meet it (craving -> absorbing and physical enough to break the pull; anxiety -> slow and grounding; loneliness -> connection or service; anger -> release then calm; celebration -> joyful, expressive, shared).`
              : "",
            `Sacred text rule: ${sourceRule[data.faithTradition ?? ""] ?? sourceRule["Spiritual, not religious"]}`,
            candidates.length
              ? [
                  "APPROVED PASSAGES. You may ONLY use passages from this list. Never quote anything else, never edit the wording, never invent a citation.",
                  ...candidates.map((c) => `- "${c.text}" — ${c.source}`),
                  "For each idea, choose the passage that best fits it, copy its text into `quote` and its exact source string into `quoteSource`.",
                  "Build the ACTIVITY around the passage you chose, not the other way round.",
                  "If no listed passage fits an idea, set quote and quoteSource to null.",
                ].join("\n")
              : "No approved passage list is available: set quote and quoteSource to null for every idea.",
            "The activity must MATCH the passage: stillness -> quiet reflection; creation -> walk, hike, sky-watching, camping; service -> volunteering or an act of kindness; making/hands -> painting, drawing, building, crafts.",
            `Reading style: ${readingRule[data.readingStyle ?? ""] ?? readingRule["verse"]}`,
            `Energy tier: ${energyRule[data.energy] ?? ""}`,
            "Across the 5 ideas mix: one still/seated, one creative or arts-and-crafts, one outdoors or movement, one act of service, one free choice.",
            data.cause
              ? `A cause they care about: ${data.cause}. Point service and giving ideas at that cause specifically.`
              : "If they have no stated cause, keep service ideas small and local (a neighbor, a shelter, a park).",
            "Make them unique and interesting, never generic 'pray for 5 minutes' or 'read your Bible'. Concrete, vivid, doable right now.",
            "Absolutely no drinks, mocktails, recipes, food rituals or kitchen ideas.",
          ].join("\n")
        : data.secularIntent
          ? [
              "SECULAR REQUEST. This person is NOT spiritual.",
              "ABSOLUTE BAN: no prayer, scripture, verses, parables, God, faith, blessing, worship, church, soul, sacred, holy or any religious framing anywhere in the output.",
              `What they need: ${data.secularIntent}.`,
              data.faithMoment
                ? `RIGHT NOW they feel: ${data.faithMoment}. Speak to that exact feeling in the \`why\` line and make the activity meet it.`
                : "",
              candidates.length
                ? [
                    "APPROVED LINES. You may ONLY use lines from this list. Never use any other quote, never change the wording, never invent a source.",
                    ...candidates.map((c) => `- "${c.text}" — ${c.source}`),
                    "For each idea, pick the line that fits best, copy its text into `quote` and its exact source string into `quoteSource`.",
                    "If no listed line fits an idea, set quote and quoteSource to null.",
                  ].join("\n")
                : "No approved line list is available: set quote and quoteSource to null for every idea.",
              `Style they asked for: ${data.secularStyle ?? "quote"} (quote = a short verified line; plain = plain meaning, no jargon; science = what the research suggests, plainly; philosophy = a practical idea from a thinker).`,
              `Energy tier: ${energyRule[data.energy] ?? ""}`,
              "Across the 5 ideas mix: one still/grounding, one creative, one outdoors or movement, one small act for someone else, one free choice.",
              "Keep everything practical: breathing, grounding, music, art, movement, cooking, making, helping.",
              "Absolutely no drinks, mocktails, recipes, food rituals or kitchen ideas.",
            ].join("\n")
          : "For non-spiritual ideas, set quote and quoteSource to null.",
      data.liked.length ? `They liked before: ${data.liked.join(", ")}.` : "",
      data.rejected.length
        ? `They rejected these, never repeat or echo them: ${data.rejected.join(", ")}.`
        : "",
      data.faithIntent
        ? "Give 5 fresh ideas."
        : [
            "Give 5 fresh ideas that sound genuinely fun to a normal adult.",
            "Spread them across different lanes (low-key, creative, social, active, adventurous) unless their interests point hard one way.",
            "At most 2 may have planAhead true; set planAhead false on the rest.",
          ].join("\n"),
    ]
      .filter(Boolean)
      .join("\n");

    try {
      const result = streamText({
        model: gateway("google/gemini-3.6-flash"),
        system,
        prompt,
        temperature: 1,
        output: Output.object({ schema: Schema }),
      });

      const out = await result.output;
      return {
        adventures: out.adventures.slice(0, 5).map((a, i) => {
          const match = data.secularIntent
            ? findSecularBySource(a.quoteSource, candidates)
            : findScriptureBySource(a.quoteSource, candidates);
          return {
          ...a,
          planAhead: a.planAhead === true,
          // Wording always comes from the vetted library; unmatched quotes are dropped.
          quote: match ? match.text : null,
          quoteSource: match ? match.source : null,
          id: `ai-${Date.now()}-${i}`,
          cat: data.faithIntent
            ? ("faith" as const)
            : data.secularIntent
              ? ("quiet" as const)
              : data.cat && (cats as readonly string[]).includes(data.cat)
                ? (data.cat as (typeof cats)[number])
                : a.cat,
          };
        }),
        error: null,
      };
    } catch (error) {
      if (NoObjectGeneratedError.isInstance(error)) {
        console.error("generateAdventures: no object");
        return { adventures: [], error: "unavailable" as const };
      }
      const message = error instanceof Error ? error.message : "";
      if (message.includes("429")) return { adventures: [], error: "busy" as const };
      if (message.includes("402")) return { adventures: [], error: "credits" as const };
      console.error(`generateAdventures failed: ${error instanceof Error ? error.name : "unknown"}`);
      return { adventures: [], error: "unavailable" as const };
    }
  });
