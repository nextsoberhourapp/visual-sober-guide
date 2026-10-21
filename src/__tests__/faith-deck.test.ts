import { describe, expect, it } from "vitest";
import { aiOnTheWay, mergeFaithDeck, nextAfterSkip, visibleAiCards } from "@/lib/faith-deck";
import { faithFallbackCards } from "@/lib/faith-fallbacks";
import { secularFallbackCards } from "@/lib/secular-fallbacks";
import { findScriptureBySource, pickScriptureCandidates } from "@/lib/scriptures";
import { findSecularBySource, isVerbatimSource, pickSecularCandidates } from "@/lib/secular-quotes";

const card = (id: string, title: string, quote: string | null = null, quoteSource: string | null = null) => ({
  id,
  title,
  why: "",
  firstStep: "",
  quote,
  quoteSource,
});

const builtIn = [
  card("fb-1", "Light a candle", "Be still, and know that I am God.", "Psalm 46:10"),
  card("fb-2", "Slow walk outside"),
];

describe("mergeFaithDeck (append-only)", () => {
  it("appends new AI cards after built-in, marked ai", () => {
    const out = mergeFaithDeck(builtIn, [card("ai-1", "Sunrise sketch")], { rejected: [] });
    expect(out.map((c) => c.id)).toEqual(["ai-1"]);
    expect(out[0]!.ai).toBe(true);
  });

  it("drops normalized duplicate titles", () => {
    const out = mergeFaithDeck(builtIn, [card("ai-1", "  light a CANDLE! ")], { rejected: [] });
    expect(out).toEqual([]);
  });

  it("drops duplicate verified passages", () => {
    const out = mergeFaithDeck(
      builtIn,
      [card("ai-1", "Quiet porch minute", "Be still, and know that I am God.", "Psalm 46:10")],
      { rejected: [] },
    );
    expect(out).toEqual([]);
  });

  it("keeps the existing skipped-card filter", () => {
    const out = mergeFaithDeck(builtIn, [card("ai-1", "Sunrise sketch")], { rejected: ["Sunrise Sketch"] });
    expect(out).toEqual([]);
  });

  it("no tradition keyword filter: a card mentioning another tradition is kept", () => {
    const out = mergeFaithDeck(builtIn, [card("ai-1", "Visit a mosque open day")], { rejected: [] });
    expect(out).toHaveLength(1);
  });

  it("AI cards keep their own quote state; no backfill from built-in verses", () => {
    const out = mergeFaithDeck(builtIn, [card("ai-1", "Sunrise sketch")], { rejected: [] });
    expect(out[0]!.quote).toBeNull();
  });

  it("result is frozen: later rejected changes don't alter an already-merged list", () => {
    const rejected: string[] = [];
    const out = mergeFaithDeck(builtIn, [card("ai-1", "Sunrise sketch")], { rejected });
    rejected.push("Sunrise sketch");
    expect(out.map((c) => c.id)).toEqual(["ai-1"]);
  });
});

describe("deck position and wrap", () => {
  const ids = ["fb-1", "fb-2", "ai-1"];
  it("advances by ID", () => {
    expect(nextAfterSkip(ids, "fb-1", false)).toEqual({ id: "fb-2", bumpBatch: false });
  });
  it("appending later cards does not change the next card from the current ID", () => {
    expect(nextAfterSkip([...ids, "ai-2"], "fb-2", false).id).toBe("ai-1");
  });
  it("last card while AI pending wraps to card 1 without a new batch (no new request)", () => {
    expect(nextAfterSkip(["fb-1", "fb-2"], "fb-2", true)).toEqual({ id: null, bumpBatch: false });
  });
  it("last card with nothing pending keeps today's behavior: fresh batch", () => {
    expect(nextAfterSkip(["fb-1", "fb-2"], "fb-2", false)).toEqual({ id: null, bumpBatch: true });
  });
});

describe("'on the way' line", () => {
  it("only when consent is exactly yes and pending", () => {
    expect(aiOnTheWay("yes", true, true)).toBe(true);
    expect(aiOnTheWay("yes", true, false)).toBe(false);
    expect(aiOnTheWay(null, true, true)).toBe(false);
    expect(aiOnTheWay("no", true, true)).toBe(false);
    expect(aiOnTheWay("yes", false, true)).toBe(false);
  });
});

describe("appended AI cards only for the matching deck + consent", () => {
  const deck = { key: "k1", aiKey: "ai-on", cards: [1, 2] };
  it("matching deck shows cards", () => expect(visibleAiCards(deck, "k1", "ai-on")).toEqual([1, 2]));
  it("changed choices hide stale cards", () => expect(visibleAiCards(deck, "k2", "ai-on")).toEqual([]));
  it("consent off hides cards", () => expect(visibleAiCards(deck, "k1", "ai-off")).toEqual([]));
  it("no deck yet", () => expect(visibleAiCards(null, "k1", "ai-on")).toEqual([]));
});

describe("built-in decks are local and stable", () => {
  it("faith built-in deck has stable IDs and order for the same choices", () => {
    const opts = { intent: "encouragement", tradition: "Christian", energy: "low", minutes: 15 };
    expect(faithFallbackCards(opts).map((c) => c.id)).toEqual(faithFallbackCards(opts).map((c) => c.id));
    expect(faithFallbackCards(opts).length).toBeGreaterThan(0);
  });
  it("faith built-in verses never come from another tradition", () => {
    const own = new Set(
      pickScriptureCandidates({ tradition: "Jewish", intent: "encouragement", energy: "low", limit: 999 }).map(
        (c) => c.source,
      ),
    );
    for (const c of faithFallbackCards({ intent: "encouragement", tradition: "Jewish", energy: "low", minutes: 15 })) {
      if (c.quoteSource) expect(own.has(c.quoteSource)).toBe(true);
    }
  });
  it("secular built-in deck has stable IDs and order", () => {
    const opts = { intent: "help me reset", energy: "med", style: "quote", minutes: 15 };
    expect(secularFallbackCards(opts).map((c) => c.id)).toEqual(secularFallbackCards(opts).map((c) => c.id));
    expect(secularFallbackCards(opts).length).toBeGreaterThan(0);
  });
});

describe("existing server-side verified quote protection (unchanged)", () => {
  it("faith: a source outside the selected tradition's list is not matched (quote dropped)", () => {
    const jewish = pickScriptureCandidates({ tradition: "Jewish", intent: "encouragement", energy: "low" });
    expect(findScriptureBySource("Quran 13:28", jewish)).toBeNull();
    expect(findScriptureBySource(null, jewish)).toBeNull();
  });
  it("faith: a listed source returns the stored wording", () => {
    const c = pickScriptureCandidates({ tradition: "Christian", intent: "encouragement", energy: "low" });
    expect(findScriptureBySource(c[0]!.source, c)?.text).toBe(c[0]!.text);
  });
  it("faith: no tradition / Other gets no candidates", () => {
    expect(pickScriptureCandidates({ tradition: "Other", intent: "encouragement", energy: "low" })).toEqual([]);
  });
  it("secular: unmatched source is not a verified quote", () => {
    const c = pickSecularCandidates({ intent: "help me reset", energy: "low" });
    expect(findSecularBySource("Made Up Person, Fake Book", c)).toBeNull();
    expect(isVerbatimSource("Made Up Person, Fake Book")).toBe(false);
  });
  it("secular: summaries are never treated as verbatim quotes", () => {
    expect(isVerbatimSource("Idea from breathing research")).toBe(false);
    expect(isVerbatimSource("Seneca, Letters to Lucilius")).toBe(true);
  });
});
