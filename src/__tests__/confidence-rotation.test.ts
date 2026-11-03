import { describe, expect, it } from "vitest";
import { DC_IDEAS, dcDeck, dcIdeaForStep } from "@/lib/library/confidence";

describe("Dating & Confidence built-in idea rotation", () => {
  it("shows every 15-minute idea once before cycling to the start", () => {
    const deck = dcDeck(15, []);
    expect(deck.length).toBeGreaterThan(3);
    const ids = Array.from({ length: deck.length }, (_, step) => dcIdeaForStep(deck, step)?.id);
    expect(new Set(ids).size).toBe(deck.length);
    expect(dcIdeaForStep(deck, deck.length)?.id).toBe(deck[0]!.id);
  });

  it("never selects ideas that exceed the chosen time or were already rejected", () => {
    const rejectedId = DC_IDEAS[0]!.id;
    const deck = dcDeck(5, [rejectedId]);
    for (let step = 0; step < deck.length; step++) {
      const idea = dcIdeaForStep(deck, step);
      expect(idea?.minutes).toBeLessThanOrEqual(5);
      expect(idea?.id).not.toBe(rejectedId);
    }
  });

  it("handles an exhausted old skip list without crashing", () => {
    const deck = dcDeck(5, DC_IDEAS.map((idea) => idea.id));
    expect(dcIdeaForStep(deck, 0)).toBeNull();
  });

  it("handles invalid step values safely", () => {
    const deck = dcDeck(15, []);
    expect(dcIdeaForStep(deck, -4)?.id).toBe(deck[0]!.id);
    expect(dcIdeaForStep(deck, Number.NaN)?.id).toBe(deck[0]!.id);
  });
});
