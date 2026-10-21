import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fakeStorage } from "./helpers/storage";
import {
  __resetAiConsentForTests,
  AI_CONSENT_KEY,
  answerAiChoice,
  registerSheetHost,
  turnAiOff,
  unregisterSheetHost,
  withAiConsent,
} from "@/lib/ai-consent";
import { mergeFaithDeck } from "@/lib/faith-deck";
import { faithFallbackCards } from "@/lib/faith-fallbacks";
import { secularFallbackCards } from "@/lib/secular-fallbacks";

const flow = readFileSync("src/components/SpiritualFlow.tsx", "utf8");
const tick = () => new Promise((r) => setTimeout(r, 0));

let store: Map<string, string>;
let host: number;
beforeEach(() => {
  store = fakeStorage();
  __resetAiConsentForTests();
  host = registerSheetHost();
  return () => unregisterSheetHost(host);
});

const OFF = { adventures: [], error: "off" };

describe.each([
  ["faith", () => faithFallbackCards({ intent: "encouragement", tradition: "Christian", energy: "low", minutes: 15 })],
  ["spiritual, not religious / secular", () => secularFallbackCards({ intent: "help me reset", energy: "low", style: "quote", minutes: 15 })],
])("%s path: built-in first, AI behind consent", (_name, built) => {
  it("unanswered: built-in cards exist locally and no AI call before a choice", async () => {
    expect(built().length).toBeGreaterThan(0);
    const run = vi.fn(async () => ({ adventures: [1] }));
    const p = withAiConsent(undefined, run, OFF);
    await tick();
    expect(run).not.toHaveBeenCalled();
    answerAiChoice("dismiss");
    expect(await p).toBe(OFF);
  });

  it("dismissed: zero AI calls and consent stays unanswered", async () => {
    const run = vi.fn(async () => ({ adventures: [1] }));
    const p = withAiConsent(undefined, run, OFF);
    answerAiChoice("dismiss");
    expect(await p).toBe(OFF);
    expect(run).not.toHaveBeenCalled();
    expect(store.has(AI_CONSENT_KEY)).toBe(false);
  });

  it("no: zero AI calls", async () => {
    store.set(AI_CONSENT_KEY, "no");
    const run = vi.fn(async () => ({ adventures: [1] }));
    expect(await withAiConsent(undefined, run, OFF)).toBe(OFF);
    expect(run).not.toHaveBeenCalled();
  });

  it("yes: exactly one call per withAiConsent (no extra over baseline)", async () => {
    store.set(AI_CONSENT_KEY, "yes");
    const run = vi.fn(async () => ({ adventures: [1] }));
    await withAiConsent(undefined, run, OFF);
    expect(run).toHaveBeenCalledTimes(1);
  });

  it("consent off mid-flight: late reply dropped, nothing to append", async () => {
    store.set(AI_CONSENT_KEY, "yes");
    let resolve!: (v: unknown) => void;
    const p = withAiConsent(undefined, () => new Promise((r) => (resolve = r)), OFF);
    await tick();
    turnAiOff();
    resolve({ adventures: [{ id: "ai-1", title: "Late" }] });
    expect(await p).toBe(OFF);
  });

  it("unmount/abort mid-flight: late reply dropped", async () => {
    store.set(AI_CONSENT_KEY, "yes");
    const ctl = new AbortController();
    let resolve!: (v: unknown) => void;
    const p = withAiConsent(ctl.signal, () => new Promise((r) => (resolve = r)), OFF);
    await tick();
    ctl.abort();
    resolve({ adventures: [{ id: "ai-1", title: "Late" }] });
    expect(await p).toBe(OFF);
  });

  it("append keeps built-in order and IDs; nothing persisted before any skip", async () => {
    vi.useFakeTimers();
    const b: { id: string; title: string; quote: string | null; quoteSource: string | null }[] = built();
    const before = b.map((c) => c.id);
    const appended = mergeFaithDeck(b, [{ id: "ai-9", title: "SENTINEL_AI_CARD", quote: null, quoteSource: null }], {
      rejected: [],
    });
    const deck = [...b, ...appended];
    expect(deck.slice(0, b.length).map((c) => c.id)).toEqual(before);
    vi.advanceTimersByTime(10 * 60 * 1000);
    vi.useRealTimers();
    for (const v of store.values()) expect(v).not.toContain("SENTINEL_AI_CARD");
    expect(store.has("nsh.query-cache")).toBe(false);
  });
});

describe("SpiritualFlow wiring (source checks)", () => {
  it("AI request still goes through withAiConsent", () => {
    expect(flow).toMatch(/queryFn:[\s\S]*withAiConsent\(/);
  });
  it("no loading placeholder card while AI works", () => {
    expect(flow).not.toContain("SkeletonCard");
  });
  it("no verse backfill from built-in cards", () => {
    expect(flow).not.toContain("fallback[n++]");
  });
  it("query retry/refetch settings unchanged", () => {
    expect(flow).toContain("retry: false");
    expect(flow).toContain("staleTime: aiStaleTime(5 * 60 * 1000)");
  });
  it("AI cards carry a visible label; quote block is not labeled AI", () => {
    expect(flow).toContain("AI-personalized idea");
    expect(flow).not.toMatch(/<figure[^>]*>[\s\S]{0,400}AI-personalized/);
  });
  it("no new storage writes for the deck", () => {
    expect(flow).not.toMatch(/localStorage|sessionStorage/);
  });
  it("timer still receives only minutes; route passes the fixed label", () => {
    expect(flow).toContain("onContinue(mins)");
    const faith = readFileSync("src/routes/faith.tsx", "utf8");
    expect(faith).toContain('a: "Spiritual practice"');
  });
});
