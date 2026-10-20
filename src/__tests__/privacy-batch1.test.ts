import { readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { QueryClient } from "@tanstack/react-query";
import { fakeStorage } from "./helpers/storage";
import {
  AI_CONSENT_KEY,
  AI_OFF,
  __resetAiConsentForTests,
  __waiterCountForTests,
  readAiConsent,
  resetAiConsentMemory,
  turnAiOff,
  withAiConsent,
} from "@/lib/ai-consent";
import { purgeStoredQueryCache } from "@/lib/query-persist";
import { wipeSession } from "@/lib/wipe";
import {
  __fetchClipForTests,
  __voiceCacheSizeForTests,
  clearVoiceCache,
  speakableText,
} from "@/lib/voice";
import { buildPlanText } from "@/lib/plan-text";
import { mapsQueryOptions } from "@/lib/maps-query";

const created: string[] = [];
const revoked: string[] = [];
let n = 0;
let bodies: string[] = [];

beforeEach(() => {
  __resetAiConsentForTests();
  created.length = 0;
  revoked.length = 0;
  bodies = [];
  vi.stubGlobal("URL", {
    createObjectURL: () => {
      const u = `blob:${++n}`;
      created.push(u);
      return u;
    },
    revokeObjectURL: (u: string) => void revoked.push(u),
  });
  vi.stubGlobal("Audio", vi.fn());
});

afterEach(() => {
  clearVoiceCache();
  vi.unstubAllGlobals();
  delete (globalThis as { window?: unknown }).window;
});

function deferredFetch() {
  let resolve!: () => void;
  const gate = new Promise<void>((r) => (resolve = r));
  vi.stubGlobal(
    "fetch",
    vi.fn(async (_u: string, init: RequestInit) => {
      bodies.push(String(init.body));
      await gate;
      return { ok: true, blob: async () => new Blob(["x"]) };
    }),
  );
  return resolve;
}

describe("A. AI results are never saved on the phone", () => {
  it("root uses no persister and nothing writes nsh.query-cache", () => {
    const root = readFileSync("src/routes/__root.tsx", "utf8");
    expect(root).not.toMatch(/PersistQueryClientProvider|persister/);
    expect(root).toMatch(/purgeStoredQueryCache\(\)/);
    const persist = readFileSync("src/lib/query-persist.ts", "utf8");
    expect(persist).not.toMatch(/setItem|createSyncStoragePersister/);
  });

  it("purges an old nsh.query-cache and leaves other keys alone", () => {
    const m = fakeStorage({
      "nsh.query-cache": JSON.stringify({ clientState: { queries: [{ queryKey: ["moment", "strong"] }, { queryKey: ["adventures"] }] } }),
      "nsh.profile": "{}",
      "other.app": "keep",
    });
    purgeStoredQueryCache();
    expect([...m.keys()].sort()).toEqual(["nsh.profile", "other.app"]);
  });

  it("after a simulated reload no AI or recovery query content is restored", () => {
    const m = fakeStorage({ "nsh.query-cache": '{"moment":"very strong"}' });
    purgeStoredQueryCache();
    const fresh = new QueryClient();
    expect(fresh.getQueryCache().getAll()).toHaveLength(0);
    expect(m.has("nsh.query-cache")).toBe(false);
  });

  it("Maps queries keep zero caching", () => {
    expect(mapsQueryOptions).toMatchObject({ staleTime: 0, gcTime: 0, refetchOnMount: "always" });
  });
});

describe("B. Delete Everything", () => {
  it("clears memory, storage, consent and voice, in order, then reloads", async () => {
    const m = fakeStorage({
      [AI_CONSENT_KEY]: "yes",
      "nsh.query-cache": "{}",
      "nsh.profile": "{}",
      "other.app": "keep",
    });
    const resolve = deferredFetch();
    resolve();
    await __fetchClipForTests("Hello there.", "Calm");
    expect(__voiceCacheSizeForTests()).toBe(1);

    const qc = new QueryClient();
    qc.setQueryData(["moment", "ai-on", 0, 10, "in my car", "strong"], { adventures: [1] });
    const order: string[] = [];
    const cancel = qc.cancelQueries.bind(qc);
    const clear = qc.clear.bind(qc);
    const client = {
      cancelQueries: async () => {
        order.push(`cancel:${readAiConsent()}`);
        return cancel();
      },
      clear: () => {
        order.push("clear");
        clear();
      },
    };
    const reload = vi.fn(() => order.push(`reload:${[...m.keys()].join(",")}`));
    const fetchSpy = globalThis.fetch as ReturnType<typeof vi.fn>;
    const calls = fetchSpy.mock.calls.length;

    await wipeSession(client, reload);

    expect(order[0]).toBe("cancel:null");
    expect(order[1]).toBe("clear");
    expect(order[2]).toBe("reload:other.app");
    expect(qc.getQueryCache().getAll()).toHaveLength(0);
    expect(readAiConsent()).toBeNull();
    expect(__waiterCountForTests()).toBe(0);
    expect(__voiceCacheSizeForTests()).toBe(0);
    expect(revoked).toEqual(created);
    expect(fetchSpy.mock.calls.length).toBe(calls); // no AI, voice or location request
    await new Promise((r) => setTimeout(r, 1100));
    expect(m.has("nsh.query-cache")).toBe(false);
  });

  it("an AI request attempted during the wipe cannot pass consent", async () => {
    fakeStorage({ [AI_CONSENT_KEY]: "yes" });
    const server = vi.fn(async () => ({ adventures: ["late"] }));
    let attempt: Promise<unknown> | null = null;
    await wipeSession(
      {
        cancelQueries: async () => {
          attempt = withAiConsent(undefined, server, { error: AI_OFF });
        },
        clear: () => {},
      },
      () => {},
    );
    // The sheet would ask again; the reload ends it. Nothing reaches the server.
    resetAiConsentMemory();
    expect(await attempt).toEqual({ error: AI_OFF });
    expect(server).not.toHaveBeenCalled();
  });

  it("Profile wires Delete Everything to wipeSession", () => {
    const src = readFileSync("src/routes/profile.tsx", "utf8");
    expect(src).toMatch(/wipeSession\(qc\)/);
    expect(src).not.toMatch(/getPosition/);
  });
});

describe("C. Voice", () => {
  it("Blueprint spoken plan says 'your trusted person', never the name", async () => {
    const text = buildPlanText({ windowLabel: "Tonight", ideas: [], drink: null, hasPerson: true });
    expect(text).toContain("If it gets loud, text your trusted person.");
    expect(buildPlanText({ windowLabel: "Tonight", ideas: [], drink: null, hasPerson: false })).toContain(
      "Pick a safe person to text.",
    );
    const resolve = deferredFetch();
    resolve();
    await __fetchClipForTests(text, "Calm");
    expect(bodies.join("")).not.toContain("Jess");
    const src = readFileSync("src/routes/blueprint.tsx", "utf8");
    expect(src).toMatch(/hasPerson: Boolean\(person\)/);
    expect(src).toMatch(/Text \$\{person\.name\}/); // on-screen text option unchanged
  });

  it("names are not rewritten; only emails and phone numbers are removed", async () => {
    fakeStorage({ "nsh.profile": JSON.stringify({ contacts: [{ name: "Grace", phone: "5551234567" }] }) });
    const resolve = deferredFetch();
    resolve();
    await __fetchClipForTests("Amazing grace. Grace is enough.", "Calm");
    await __fetchClipForTests("I stayed for the hour. — Marcus", "Calm");
    expect(JSON.parse(bodies[0]!).text).toBe("Amazing grace. Grace is enough.");
    expect(JSON.parse(bodies[1]!).text).toBe("I stayed for the hour. — Marcus");
    expect(speakableText("Text me at jo@mail.com or 313-555-0199 now.")).toBe("Text me at or now.");
    expect(speakableText("Breathe for 5 minutes.")).toBe("Breathe for 5 minutes.");
  });

  it("a late voice fetch after clearVoiceCache is not cached, is revoked and is not played", async () => {
    const resolve = deferredFetch();
    const p = __fetchClipForTests("Late line.", "Calm").catch((e) => e);
    clearVoiceCache();
    resolve();
    const err = await p;
    expect((err as DOMException).name).toBe("AbortError");
    expect(__voiceCacheSizeForTests()).toBe(0);
    expect(created.length).toBeLessThanOrEqual(1);
    expect(revoked).toEqual(created);
    expect(Audio).not.toHaveBeenCalled();
  });
});

describe("D. Late AI replies", () => {
  const late = () => {
    let resolve!: (v: unknown) => void;
    const p = new Promise((r) => (resolve = r));
    return { run: () => p, resolve };
  };

  it("after abort", async () => {
    fakeStorage({ [AI_CONSENT_KEY]: "yes" });
    const ctl = new AbortController();
    const l = late();
    const out = withAiConsent(ctl.signal, l.run, { error: AI_OFF });
    await Promise.resolve();
    ctl.abort();
    l.resolve({ adventures: ["late"] });
    expect(await out).toEqual({ error: AI_OFF });
  });

  it("after turnAiOff", async () => {
    fakeStorage({ [AI_CONSENT_KEY]: "yes" });
    const l = late();
    const out = withAiConsent(undefined, l.run, { error: AI_OFF });
    await Promise.resolve();
    turnAiOff();
    l.resolve({ adventures: ["late"] });
    expect(await out).toEqual({ error: AI_OFF });
  });

  it("after resetAiConsentMemory", async () => {
    fakeStorage({ [AI_CONSENT_KEY]: "yes" });
    const l = late();
    const out = withAiConsent(undefined, l.run, { error: AI_OFF });
    await Promise.resolve();
    resetAiConsentMemory();
    l.resolve({ adventures: ["late"] });
    expect(await out).toEqual({ error: AI_OFF });
  });

  it("a normal reply still comes through", async () => {
    fakeStorage({ [AI_CONSENT_KEY]: "yes" });
    expect(await withAiConsent(undefined, async () => ({ ok: 1 }), { error: AI_OFF })).toEqual({ ok: 1 });
  });

  it("the AI-off button removes AI queries from memory", () => {
    const src = readFileSync("src/routes/profile.tsx", "utf8");
    expect(src).toMatch(/for \(const k of AI_QUERY_KEYS\)[\s\S]*?qc\.removeQueries\(\{ queryKey: \[k\] \}\)/);
  });
});
