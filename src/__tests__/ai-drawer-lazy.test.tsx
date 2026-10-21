import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

const loads = vi.hoisted(() => ({ count: 0 }));
vi.mock("@/components/AiChoiceDrawer", () => {
  loads.count++;
  return { default: () => null };
});

import { AiChoiceSheet } from "@/components/AiChoiceSheet";
import {
  __resetAiConsentForTests,
  AI_CONSENT_KEY,
  answerAiChoice,
  ensureAiConsent,
  isSheetVisibleFor,
  readAiConsent,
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

/** What a mounted AiChoiceHost renders for its current visibility. */
function renderHost(host: number) {
  renderToStaticMarkup(<AiChoiceSheet open={isSheetVisibleFor(host)} />);
}

let storage: ReturnType<typeof installStorage>;
let host: number;
beforeEach(() => {
  vi.resetModules();
  loads.count = 0;
  storage = installStorage();
  __resetAiConsentForTests();
  host = registerSheetHost();
  return () => unregisterSheetHost(host);
});

describe("AI choice drawer loads only when the sheet is shown", () => {
  it("1. saved yes: drawer module never requested", async () => {
    storage.setItem(AI_CONSENT_KEY, "yes");
    expect(await ensureAiConsent()).toBe(true);
    renderHost(host);
    await tick();
    expect(loads.count).toBe(0);
  });

  it("2. saved no: drawer module never requested", async () => {
    storage.setItem(AI_CONSENT_KEY, "no");
    expect(await ensureAiConsent()).toBe(false);
    renderHost(host);
    await tick();
    expect(loads.count).toBe(0);
  });

  it("no early preload: unanswered consent alone does not fetch the drawer", async () => {
    expect(readAiConsent()).toBe(null);
    renderHost(host);
    await tick();
    expect(loads.count).toBe(0);
  });

  it("3 + 4. fresh user: drawer requested when the sheet opens; no AI call while loading", async () => {
    const run = vi.fn(async () => "ideas");
    const pending = withAiConsent(undefined, run, "off");
    renderHost(host);
    await tick();
    expect(loads.count).toBe(1);
    expect(run).not.toHaveBeenCalled();
    answerAiChoice("yes");
    expect(await pending).toBe("ideas");
  });

  it("5. USE AI IDEAS: normal AI request proceeds", async () => {
    const run = vi.fn(async () => "ideas");
    const pending = withAiConsent(undefined, run, "off");
    answerAiChoice("yes");
    expect(await pending).toBe("ideas");
    expect(run).toHaveBeenCalledTimes(1);
    expect(storage.getItem(AI_CONSENT_KEY)).toBe("yes");
  });

  it("6. USE BUILT-IN IDEAS: no AI request", async () => {
    const run = vi.fn(async () => "ideas");
    const pending = withAiConsent(undefined, run, "off");
    answerAiChoice("no");
    expect(await pending).toBe("off");
    expect(run).not.toHaveBeenCalled();
    expect(storage.getItem(AI_CONSENT_KEY)).toBe("no");
  });

  it("7. dismiss: stores nothing, consent stays null, no AI request, can ask again", async () => {
    const run = vi.fn(async () => "ideas");
    const pending = withAiConsent(undefined, run, "off");
    answerAiChoice("dismiss");
    expect(await pending).toBe("off");
    expect(run).not.toHaveBeenCalled();
    expect(storage.getItem(AI_CONSENT_KEY)).toBe(null);
    expect(readAiConsent()).toBe(null);
    void ensureAiConsent();
    expect(isSheetVisibleFor(host)).toBe(true);
    answerAiChoice("dismiss");
  });

  it("8. Faith and Moment flows still mount the consent host", () => {
    for (const f of ["src/components/SpiritualFlow.tsx", "src/components/MomentResult.tsx"]) {
      expect(readFileSync(f, "utf8")).toContain("<AiChoiceHost />");
    }
    const sheet = readFileSync("src/components/AiChoiceSheet.tsx", "utf8");
    expect(sheet).not.toMatch(/from "@\/components\/ui\/drawer"/);
    expect(sheet).toContain('lazy(() => import("./AiChoiceDrawer"))');
    expect(readFileSync("src/components/AiChoiceDrawer.tsx", "utf8")).not.toContain(
      "AiChoiceSheet",
    );
  });
});
