import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { rankedFor, suggestions } from "@/lib/activity-images";
import { libraryIdeas } from "@/lib/library/shared";
import { RETIRED_IDS } from "@/lib/library/retired";
import { AN_LIBRARY_IDEAS, animalIdeaFits } from "@/lib/library/animals";
import { GP_LIBRARY_PLAYS } from "@/lib/library/game-plan";
import { DC_IDEAS, dcDeck } from "@/lib/library/confidence";
import { builtinNshIds, ANIMAL_BUILTIN_IDS, GAME_PLAN_BUILTIN_IDS } from "@/lib/builtin-ids";
import { fitsBuiltIn } from "@/lib/scenic";
import { defaultProfile, type Category, type Profile } from "@/lib/profile";
import mocktails from "@/assets/mocktails.jpg";

const p = (o: Partial<Profile>): Profile => ({ ...defaultProfile, ...o });

/** IDs that shipped before the library pass. They must never disappear. */
const SHIPPED_IDS = [
  "berry-spritz", "citrus-fizz", "ginger-mule", "block-walk", "porch-sit", "sunset-drive",
  "box-breathe", "ride-wave", "short-prayer", "walk-pray", "serve-someone", "paint-hour",
  "play-music", "cook-something", "call-friend", "bowling", "coffee-meet", "gym-30", "stretch",
  "seat-stay", "halftime-coffee", "movie-night", "jazz-record", "comedy-special", "podcast-walk",
  "controller-hour", "photo-walk", "write-scene", "make-a-beat", "kitchen-new-dish", "museum-hour",
  "thrift-run", "arcade-run", "escape-room", "trivia-night", "skating-session", "game-night",
  "live-music", "shoot-hoops", "pickleball", "swim-laps", "boxing-bag", "yoga-flow", "bike-ride",
  "trail-hike", "climbing-gym", "go-karts", "kayak-hour", "driving-range", "sunrise-drive",
  "volunteer-shift",
  "brush-pet", "teach-trick", "pet-photos", "draw-pet", "animal-videos", "dog-park", "cat-cafe",
  "shelter-visit", "pet-store", "trail-walk",
  "gp-order", "gp-lap", "gp-text", "gp-hot-takes",
];

const ACTIVE_ONLY = ["o-jog-easy", "m-stairs", "m-skate", "m-swim-out", "m-pickup-game"];

const BANNED = [
  "bar", "liquor", "vodka", "beer", "wine", "shots", "bet", "prop", "wager", "casino", "gamble",
  "sober", "last round", "drinking stretch", "cooler duty",
];
const banned = (t: string) =>
  BANNED.filter((w) => new RegExp(`\\b${w}\\b`, "i").test(t));

/** Every new or reworded text from the library pass. */
const newTexts: { id: string; text: string }[] = [
  ...libraryIdeas.map((s) => ({ id: s.id, text: `${s.title} ${s.firstStep} ${s.caption}` })),
  ...AN_LIBRARY_IDEAS.map((a) => ({ id: a.id, text: `${a.title} ${a.firstStep}` })),
  ...GP_LIBRARY_PLAYS.map((g) => ({ id: g.id, text: `${g.title} ${g.firstStep}` })),
  ...DC_IDEAS.map((d) => ({ id: d.id, text: `${d.title} ${d.firstStep}` })),
  ...["ginger-mule", "live-music"].map((id) => {
    const s = suggestions.find((x) => x.id === id)!;
    return { id, text: `${s.title} ${s.caption}` };
  }),
];

const allIds = [
  ...suggestions.map((s) => s.id),
  ...ANIMAL_BUILTIN_IDS,
  ...GAME_PLAN_BUILTIN_IDS,
  ...DC_IDEAS.map((d) => d.id),
];

describe("built-in library", () => {
  it("counts: shared pool 118, Dating & Confidence 15, Game Plan 19, Animals 20", () => {
    expect(suggestions).toHaveLength(118);
    expect(libraryIdeas).toHaveLength(67);
    expect(DC_IDEAS).toHaveLength(15);
    expect(GAME_PLAN_BUILTIN_IDS).toHaveLength(19);
    expect(ANIMAL_BUILTIN_IDS).toHaveLength(20);
  });

  it("every ID is unique across all decks", () => {
    expect(new Set(allIds).size).toBe(allIds.length);
  });

  it("retired IDs never show and are never reused", () => {
    for (const r of RETIRED_IDS) expect(allIds).not.toContain(r);
    const set = builtinNshIds();
    for (const r of RETIRED_IDS) expect(set.has(r)).toBe(true);
    const gp = readFileSync("src/routes/game-plan.tsx", "utf8");
    expect(gp).not.toContain('id: "gp-props"');
  });

  it("shipped IDs never disappear", () => {
    const set = builtinNshIds();
    for (const id of SHIPPED_IDS) expect(set.has(id), id).toBe(true);
  });

  it("every built-in ID is in the shared registry", () => {
    const set = builtinNshIds();
    for (const id of allIds) expect(set.has(id), id).toBe(true);
  });

  it("schema values are valid", () => {
    for (const s of libraryIdeas) {
      expect(["low", "med", "high"]).toContain(s.energy);
      expect(["alone", "people"]).toContain(s.social);
      expect(["free", "cheap"]).toContain(s.cost);
      expect(["home", "out"]).toContain(s.where);
      expect([5, 10, 15, 20, 30, 60]).toContain(s.minutes);
      expect(s.status).toBe("active");
      expect(s.since).toBeTruthy();
      expect(s.title.trim().length).toBeGreaterThan(0);
      expect(s.firstStep?.trim().length).toBeGreaterThan(0);
      expect(typeof s.image).toBe("string"); // "" = calm teal card (Batch E)
    }
  });

  it("normalized titles are unique within the shared pool", () => {
    const norm = suggestions.map((s) => s.title.toLowerCase().replace(/[^a-z0-9]/g, ""));
    expect(new Set(norm).size).toBe(norm.length);
  });

  it("no shown built-in idea is longer than the chosen time", () => {
    for (const m of [5, 10, 15, 20, 30, 60]) {
      for (const s of rankedFor(p({ minutes: m })).filter((x) => fitsBuiltIn(x, m))) {
        expect(s.minutes).toBeLessThanOrEqual(m);
      }
      for (const d of dcDeck(m, [])) expect(d.minutes).toBeLessThanOrEqual(m);
    }
  });

  it("exactly the approved five ideas are active-only; warm shower is not", () => {
    expect(suggestions.filter((s) => s.activeOnly).map((s) => s.id).sort()).toEqual([...ACTIVE_ONLY].sort());
    expect(suggestions.find((s) => s.id === "q-shower-reset")!.activeOnly).toBeFalsy();
  });

  it("a seated profile never sees an active-only idea", () => {
    const seated = p({ body: "seated" });
    for (const s of rankedFor(seated)) expect(ACTIVE_ONLY).not.toContain(s.id);
    expect(rankedFor(seated).map((s) => s.id)).toContain("q-shower-reset");
  });

  it("light and athletic profiles can still see active-only ideas", () => {
    for (const body of ["light", "athletic"] as const) {
      const ids = rankedFor(p({ body })).map((s) => s.id);
      for (const id of ACTIVE_ONLY) expect(ids).toContain(id);
    }
  });

  it("every category still has ideas for a seated profile at every time", () => {
    const cats: Category[] = ["drink", "outside", "quiet", "creative", "social", "move", "gameday"];
    for (const c of cats) {
      for (const m of [15, 30, 60]) {
        const list = rankedFor(p({ body: "seated", minutes: m }), c).filter((s) => fitsBuiltIn(s, m));
        expect(list.length, `${c} @ ${m}`).toBeGreaterThan(0);
      }
    }
  });

  it("coverage: every time, energy, social and cost has at least one idea", () => {
    for (const minutes of [5, 15, 30, 60])
      for (const energy of ["low", "med", "high"] as const)
        for (const social of ["alone", "people"] as const)
          for (const budget of ["free", "cheap"] as const)
            for (const body of ["seated", "light", "athletic"] as const) {
              const list = rankedFor(p({ minutes, energy, social, budget, body })).filter((s) =>
                fitsBuiltIn(s, minutes),
              );
              expect(list.length).toBeGreaterThan(0);
            }
  });

  it("destination ideas say pick a place first and never say drive or travel there", () => {
    const dest = [
      ...suggestions.filter((s) => s.needsDestination && s.firstStep),
      ...AN_LIBRARY_IDEAS.filter((a) => a.needsDestination),
      ...DC_IDEAS.filter((d) => d.needsDestination),
    ];
    expect(dest.length).toBeGreaterThan(0);
    for (const d of dest) {
      expect(d.firstStep ?? "").not.toMatch(/\b(drive|driving|head straight|travel)\b/i);
    }
    expect(suggestions.find((s) => s.id === "sunset-drive")!.needsDestination).toBe(true);
    expect(suggestions.find((s) => s.id === "sunrise-drive")!.needsDestination).toBe(true);
  });

  it("Pick and Moment send built-in destination ideas through FIND A PLACE NEAR ME", () => {
    expect(readFileSync("src/routes/pick.tsx", "utf8")).toContain("|| !!current.needsDestination");
    expect(readFileSync("src/components/MomentResult.tsx", "utf8")).toContain("|| (!scenic && current.needsDestination)");
  });

  it("no banned words in any new or reworded text", () => {
    for (const t of newTexts) expect(banned(t.text), t.id).toEqual([]);
  });

  it("no social card uses the drink photo", () => {
    for (const s of suggestions.filter((x) => x.cat === "social")) expect(s.image, s.id).not.toBe(mocktails);
  });

  it("pet ideas that handle an animal list species; dog-only never shows for a cat", () => {
    for (const id of ["an-new-walk", "an-brush-gentle", "an-treat-hunt", "an-pet-sit"]) {
      expect(AN_LIBRARY_IDEAS.find((a) => a.id === id)!.species?.length).toBeGreaterThan(0);
    }
    const dogOnly = AN_LIBRARY_IDEAS.filter((a) => a.species?.length === 1 && a.species[0] === "dog");
    expect(dogOnly.length).toBeGreaterThan(0);
    for (const a of dogOnly) expect(animalIdeaFits(a, "cat")).toBe(false);
    for (const a of AN_LIBRARY_IDEAS.filter((x) => x.needs === "pet")) expect(animalIdeaFits(a, "none")).toBe(false);
  });

  it("library adds no new saved settings", () => {
    for (const f of ["define", "shared", "retired", "animals", "game-plan", "confidence"]) {
      const src = readFileSync(`src/lib/library/${f}.ts`, "utf8");
      expect(src).not.toMatch(/localStorage|sessionStorage|nsh\./);
    }
  });
});


const BANNED_WORDS = /\b(bars?|shots?|last call|happy hour|buzz\w*|hangover|tipsy|booze|beers?|wines?|liquor|vodka|bets?|betting|props?|odds|wager\w*|casinos?|sober|sobriety|craving\w*|relapse\w*|recovery|urges?|addict\w*)\b/i;

describe("banned words in built-in idea text", () => {
  const texts: string[] = [
    ...suggestions.flatMap((s) => [s.title, s.caption ?? ""]),
    ...libraryIdeas.flatMap((s) => [s.title, s.caption ?? "", s.firstStep ?? ""]),
    ...AN_LIBRARY_IDEAS.flatMap((a) => [a.title, a.firstStep]),
    ...GP_LIBRARY_PLAYS.flatMap((g) => [g.title, g.firstStep]),
    ...DC_IDEAS.flatMap((d) => [d.title, d.firstStep]),
  ];
  it("no built-in title, caption or first step uses a banned word", () => {
    expect(texts.filter((t) => BANNED_WORDS.test(t))).toEqual([]);
  });
  it("no Dating & Confidence title uses the word date", () => {
    expect(DC_IDEAS.filter((d) => /\bdates?\b/i.test(d.title))).toEqual([]);
  });
});

describe("banned words in older built-in Animals and Game Plan cards", () => {
  const block = (file: string, start: string) => {
    const src = readFileSync(`src/routes/${file}`, "utf8");
    const from = src.indexOf(start);
    return src.slice(from, src.indexOf("\n];", from));
  };
  const strings = (text: string) => [...text.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);
  const gp = block("game-plan.tsx", "const fallbackPlays = [");
  const an = block("animals.tsx", "const homeIdeas") + block("animals.tsx", "const outIdeas");
  it("finds every older card", () => {
    expect(gp.match(/id: "gp-/g)?.length).toBe(4);
    expect(an.match(/id: "/g)?.length).toBe(10);
  });
  it("no older card text uses a banned word", () => {
    expect([...strings(gp), ...strings(an)].filter((t): t is string => !!t && BANNED_WORDS.test(t))).toEqual([]);
  });
});
