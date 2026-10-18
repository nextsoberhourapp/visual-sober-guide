import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import {
  __resetAiConsentForTests,
  __sheetHostCountForTests,
  __subscribeAiConsentForTests,
  __waiterCountForTests,
  AI_CONSENT_KEY,
  AI_OFF,
  answerAiChoice,
  ensureAiConsent,
  isSheetVisibleFor,
  registerSheetHost,
  unregisterSheetHost,
  withAiConsent,
} from "@/lib/ai-consent";

function installStorage() {
  const m = new Map<string, string>();
  const storage = {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, String(v)),
    removeItem: (k: string) => void m.delete(k),
  };
  (globalThis as unknown as { window: unknown }).window = { localStorage: storage };
  return storage;
}

const tick = () => new Promise((r) => setTimeout(r, 0));
const src = readFileSync("src/lib/ai-consent.ts", "utf8");
const body = (name: string) => {
  const start = src.indexOf(`export function ${name}(`);
  const next = src.indexOf("\nexport ", start + 1);
  return src.slice(start, next === -1 ? undefined : next);
};

let storage: ReturnType<typeof installStorage>;
const hostsToClean: number[] = [];
beforeEach(() => {
  storage = installStorage();
  __resetAiConsentForTests();
  hostsToClean.length = 0;
});

describe("AI choice sheet hosting", () => {
  it("ordinary useAiConsent consumers never register as visual hosts", () => {
    const reader = body("useAiConsent");
    expect(reader).not.toContain("registerSheetHost");
    expect(reader).not.toContain("hosts");
    expect(reader).not.toContain("sheetOpen");
    expect(body("useAiSheetHost")).toContain("registerSheetHost");
  });

  it("both hooks use the server-rendering-safe three-argument subscription", () => {
    for (const name of ["useAiConsent", "useAiSheetHost"]) {
      expect(body(name)).toMatch(
        /useSyncExternalStore\(\s*subscribe,\s*\(\) => version,\s*\(\) => 0,?\s*\)/,
      );
    }
  });

  it("AiChoiceHost uses the host hook for visibility", () => {
    const sheet = readFileSync("src/components/AiChoiceSheet.tsx", "utf8");
    expect(sheet).toContain("useAiSheetHost()");
  });

  it("a host mounted after a request began waiting sees the open sheet", async () => {
    const pending = ensureAiConsent();
    const h = registerSheetHost();
    expect(isSheetVisibleFor(h)).toBe(true);
    answerAiChoice("yes");
    expect(await pending).toBe(true);
    unregisterSheetHost(h);
  });

  it("state changes notify subscribers so the host updates", () => {
    const h = registerSheetHost();
    const l = vi.fn();
    const off = __subscribeAiConsentForTests(l);
    expect(isSheetVisibleFor(h)).toBe(false);
    void ensureAiConsent();
    expect(l).toHaveBeenCalled();
    expect(isSheetVisibleFor(h)).toBe(true);
    l.mockClear();
    answerAiChoice("dismiss");
    expect(l).toHaveBeenCalled();
    expect(isSheetVisibleFor(h)).toBe(false);
    off();
    unregisterSheetHost(h);
  });

  it("only the first host shows the sheet", () => {
    const a = registerSheetHost();
    const b = registerSheetHost();
    void ensureAiConsent();
    expect(isSheetVisibleFor(a)).toBe(true);
    expect(isSheetVisibleFor(b)).toBe(false);
    answerAiChoice("dismiss");
    unregisterSheetHost(a);
    unregisterSheetHost(b);
  });

  it("request waits while unanswered; yes resolves and allows AI", async () => {
    const h = registerSheetHost();
    const run = vi.fn(async () => "idea");
    const p = withAiConsent(undefined, run, AI_OFF);
    await tick();
    expect(run).not.toHaveBeenCalled();
    expect(__waiterCountForTests()).toBe(1);
    answerAiChoice("yes");
    expect(await p).toBe("idea");
    expect(run).toHaveBeenCalledOnce();
    expect(storage.getItem(AI_CONSENT_KEY)).toBe("yes");
    unregisterSheetHost(h);
  });

  it("no resolves without AI and stores no", async () => {
    const h = registerSheetHost();
    const run = vi.fn(async () => "idea");
    const p = withAiConsent(undefined, run, AI_OFF);
    await tick();
    answerAiChoice("no");
    expect(await p).toBe(AI_OFF);
    expect(run).not.toHaveBeenCalled();
    expect(storage.getItem(AI_CONSENT_KEY)).toBe("no");
    unregisterSheetHost(h);
  });

  it("dismiss stores nothing and sends nothing", async () => {
    const h = registerSheetHost();
    const run = vi.fn(async () => "idea");
    const p = withAiConsent(undefined, run, AI_OFF);
    await tick();
    answerAiChoice("dismiss");
    expect(await p).toBe(AI_OFF);
    expect(run).not.toHaveBeenCalled();
    expect(storage.getItem(AI_CONSENT_KEY)).toBeNull();
    unregisterSheetHost(h);
  });

  it("last-host unmount resolves waiters false; none stranded", async () => {
    const a = registerSheetHost();
    const b = registerSheetHost();
    const p1 = ensureAiConsent();
    const p2 = ensureAiConsent();
    unregisterSheetHost(a);
    expect(__waiterCountForTests()).toBe(2);
    unregisterSheetHost(b);
    expect(await p1).toBe(false);
    expect(await p2).toBe(false);
    expect(__waiterCountForTests()).toBe(0);
    expect(__sheetHostCountForTests()).toBe(0);
    expect(storage.getItem(AI_CONSENT_KEY)).toBeNull();
  });
});
