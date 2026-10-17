import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  __resetAiConsentForTests,
  AI_CONSENT_KEY,
  AI_OFF,
  answerAiChoice,
  ensureAiConsent,
  readAiConsent,
  resetAiConsentMemory,
  withAiConsent,
} from "@/lib/ai-consent";
import { rankedFor } from "@/lib/activity-images";
import { faithFallbackCards } from "@/lib/faith-fallbacks";
import { secularFallbackCards } from "@/lib/secular-fallbacks";
import { defaultProfile } from "@/lib/profile";
import { readFileSync } from "node:fs";

function installStorage() {
  const m = new Map<string, string>();
  const storage = {
    get length() {
      return m.size;
    },
    key: (i: number) => [...m.keys()][i] ?? null,
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
    clear: () => m.clear(),
  };
  (globalThis as unknown as { window: unknown }).window = { localStorage: storage };
  return storage;
}

const tick = () => new Promise((r) => setTimeout(r, 0));

beforeEach(() => {
  installStorage();
  __resetAiConsentForTests();
});

describe("AI consent guard", () => {
  it("starts unanswered (nobody pre-set to yes)", () => {
    expect(readAiConsent()).toBeNull();
  });

  it("unexpected stored values count as unanswered", () => {
    window.localStorage.setItem(AI_CONSENT_KEY, "maybe");
    expect(readAiConsent()).toBeNull();
  });

  it("no AI call before a choice is made", async () => {
    const ai = vi.fn(async () => ({ adventures: [{ title: "x" }], error: null }));
    const p = withAiConsent(undefined, ai, { adventures: [], error: AI_OFF });
    await tick();
    expect(ai).not.toHaveBeenCalled();
    answerAiChoice("yes");
    await p;
    expect(ai).toHaveBeenCalledTimes(1);
  });

  it("consent = no: AI function is never called and the off result is returned", async () => {
    window.localStorage.setItem(AI_CONSENT_KEY, "no");
    const ai = vi.fn(async () => ({ lines: ["x"], error: null }));
    const out = await withAiConsent(undefined, ai, { lines: [], error: AI_OFF });
    expect(ai).not.toHaveBeenCalled();
    expect(out).toEqual({ lines: [], error: AI_OFF });
  });

  it("consent = yes: AI function runs", async () => {
    window.localStorage.setItem(AI_CONSENT_KEY, "yes");
    const ai = vi.fn(async () => ({ text: "ok", error: null }));
    expect(await withAiConsent(undefined, ai, { text: "", error: AI_OFF })).toEqual({
      text: "ok",
      error: null,
    });
    expect(ai).toHaveBeenCalledTimes(1);
  });

  it("dismissing sends nothing and stores nothing", async () => {
    const ai = vi.fn(async () => 1);
    const p = withAiConsent(undefined, ai, 0);
    await tick();
    answerAiChoice("dismiss");
    expect(await p).toBe(0);
    expect(ai).not.toHaveBeenCalled();
    expect(window.localStorage.getItem(AI_CONSENT_KEY)).toBeNull();
  });

  it("choosing built-in ideas stores no and sends nothing", async () => {
    const ai = vi.fn(async () => 1);
    const p = withAiConsent(undefined, ai, 0);
    await tick();
    answerAiChoice("no");
    expect(await p).toBe(0);
    expect(ai).not.toHaveBeenCalled();
    expect(window.localStorage.getItem(AI_CONSENT_KEY)).toBe("no");
  });

  it("simultaneous callers share one answer", async () => {
    const a = ensureAiConsent();
    const b = ensureAiConsent();
    answerAiChoice("yes");
    expect(await Promise.all([a, b])).toEqual([true, true]);
  });

  it("leaving the screen (abort) cancels the pending request", async () => {
    const ctrl = new AbortController();
    const ai = vi.fn(async () => 1);
    const p = withAiConsent(ctrl.signal, ai, 0);
    ctrl.abort();
    expect(await p).toBe(0);
    answerAiChoice("yes");
    await tick();
    expect(ai).not.toHaveBeenCalled();
  });

  it("Delete Everything resets pending in-memory consent", async () => {
    const p = ensureAiConsent();
    resetAiConsentMemory();
    expect(await p).toBe(false);
  });

  it("same session: yes → Delete Everything → not authorized until yes is chosen again", async () => {
    const { wipeEverything } = await import("@/lib/wipe");
    const ai = vi.fn(async () => ({ adventures: [{ title: "x" }], error: null }));

    answerAiChoice("yes");
    expect(readAiConsent()).toBe("yes");
    await withAiConsent(undefined, ai, { adventures: [], error: AI_OFF });
    expect(ai).toHaveBeenCalledTimes(1);

    // Same calls the Profile screen makes for Delete Everything.
    wipeEverything();
    resetAiConsentMemory();

    expect(window.localStorage.getItem(AI_CONSENT_KEY)).toBeNull();
    expect(readAiConsent()).toBeNull();

    const next = withAiConsent(undefined, ai, { adventures: [], error: AI_OFF });
    await tick();
    expect(ai).toHaveBeenCalledTimes(1); // nothing sent: waiting for a fresh choice

    answerAiChoice("dismiss");
    expect(await next).toEqual({ adventures: [], error: AI_OFF });
    expect(ai).toHaveBeenCalledTimes(1);

    const again = withAiConsent(undefined, ai, { adventures: [], error: AI_OFF });
    await tick();
    answerAiChoice("yes");
    await again;
    expect(ai).toHaveBeenCalledTimes(2);
  });
});

describe("non-empty built-in content at every AI site (declined / error / empty)", () => {
  it("activity screens (pick, moment, blueprint) use rankedFor", () => {
    expect(rankedFor(defaultProfile).length).toBeGreaterThan(0);
  });
  it("Faith & Quiet uses faith and secular standby decks", () => {
    for (const intent of [
      "encouragement",
      "prayer or reflection",
      "spiritual guidance",
      "a faith-based activity",
    ]) {
      expect(
        faithFallbackCards({ intent, tradition: "Christian", energy: "med", minutes: 15 }).length,
      ).toBeGreaterThan(0);
    }
    for (const intent of ["encourage me", "help me reset", "give me something to do"]) {
      expect(secularFallbackCards({ intent, energy: "low", minutes: 15 }).length).toBeGreaterThan(
        0,
      );
    }
  });
  it("Game plan and Animals keep their local lists", () => {
    const gp = readFileSync("src/routes/game-plan.tsx", "utf8");
    expect(gp).toMatch(/const fallbackPlays = \[/);
    expect(gp).toContain("fromAi.length ? fromAi : fallbackPlays");
    const an = readFileSync("src/routes/animals.tsx", "utf8");
    expect(an).toContain("const rest = fallbackCards(prefs);");
  });
  it("Dating & Confidence and Guide show a neutral state, never a blank one", () => {
    const c = readFileSync("src/routes/confidence.tsx", "utf8");
    expect(c.match(/<AiNeutralState/g)?.length).toBe(2);
    const g = readFileSync("src/routes/guide.tsx", "utf8");
    expect(g).toContain("guideFailureReply(res.error)");
  });
});

describe("Guide failure wording", () => {
  it("consent not yes: reply may tell the person to turn AI on", async () => {
    const { guideFailureReply } = await import("@/lib/ai-payload");
    expect(guideFailureReply(AI_OFF)).toContain("Turn on AI ideas in You");
  });

  it("consent yes but AI fails: reply never says to turn AI on", async () => {
    const { guideFailureReply } = await import("@/lib/ai-payload");
    for (const e of ["unavailable", "busy", "credits", null, undefined]) {
      const t = guideFailureReply(e);
      expect(t.length).toBeGreaterThan(0);
      expect(t).not.toContain("Turn on AI");
    }
  });
});
