import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import {
  COMFORT_KEY,
  DEFAULT_COMFORT,
  clearComfort,
  loadComfort,
  requestedAccommodations,
  saveComfort,
  setComfortAnswer,
  type ComfortPrefs,
} from "@/lib/comfort";
import { wipeEverything } from "@/lib/wipe";

function makeStore() {
  const map = new Map<string, string>();
  return {
    map,
    getItem: vi.fn((k: string) => (map.has(k) ? map.get(k)! : null)),
    setItem: vi.fn((k: string, v: string) => void map.set(k, String(v))),
    removeItem: vi.fn((k: string) => void map.delete(k)),
    key: vi.fn((i: number) => Array.from(map.keys())[i] ?? null),
    get length() {
      return map.size;
    },
    clear: vi.fn(() => map.clear()),
  };
}

let store: ReturnType<typeof makeStore>;
beforeEach(() => {
  store = makeStore();
  vi.stubGlobal("window", { localStorage: store });
});
afterEach(() => vi.unstubAllGlobals());

const ALL_PREFER: ComfortPrefs = { ...DEFAULT_COMFORT };
const MIXED: ComfortPrefs = {
  stepFree: "yes",
  seating: "no",
  restroom: "prefer_not",
  quiet: "yes",
  shortWalks: "no",
};

describe("comfort storage", () => {
  it("1. defaults when nothing is saved", () => {
    expect(loadComfort()).toEqual(ALL_PREFER);
  });

  it("2. save then load round trip", () => {
    expect(saveComfort(MIXED)).toEqual({ ok: true });
    expect(loadComfort()).toEqual(MIXED);
    expect(JSON.parse(store.map.get(COMFORT_KEY)!)).toEqual({ v: 1, prefs: MIXED });
  });

  it("3. malformed JSON returns defaults", () => {
    store.map.set(COMFORT_KEY, "{not json");
    expect(loadComfort()).toEqual(ALL_PREFER);
  });

  it("4. wrong shapes return defaults", () => {
    for (const raw of ["[]", "null", '"hello"', '{"v":1}', '{"v":1,"prefs":[]}']) {
      store.map.set(COMFORT_KEY, raw);
      expect(loadComfort()).toEqual(ALL_PREFER);
    }
  });

  it("5. unsupported version is never overwritten", () => {
    const newer = JSON.stringify({ v: 2, prefs: { stepFree: "yes", future: 1 } });
    store.map.set(COMFORT_KEY, newer);
    expect(loadComfort()).toEqual(ALL_PREFER);
    expect(saveComfort(MIXED)).toEqual({ ok: false, reason: "unsupported_version" });
    expect(setComfortAnswer("quiet", "yes")).toEqual({ ok: false, reason: "unsupported_version" });
    expect(store.map.get(COMFORT_KEY)).toBe(newer);
  });

  it("6. one invalid field resets only that field; invalid set input is refused", () => {
    store.map.set(COMFORT_KEY, JSON.stringify({ v: 1, prefs: { ...MIXED, seating: "maybe" } }));
    expect(loadComfort()).toEqual({ ...MIXED, seating: "prefer_not" });

    const before = store.map.get(COMFORT_KEY);
    store.setItem.mockClear();
    expect(setComfortAnswer("elevator" as never, "yes")).toEqual({ ok: false, reason: "invalid" });
    expect(setComfortAnswer("quiet", "sometimes" as never)).toEqual({ ok: false, reason: "invalid" });
    expect(store.setItem).not.toHaveBeenCalled();
    expect(store.map.get(COMFORT_KEY)).toBe(before);
  });

  it("7. unknown extra keys are dropped on save", () => {
    saveComfort({ ...MIXED, extra: "x", location: "home" } as never);
    const saved = JSON.parse(store.map.get(COMFORT_KEY)!);
    expect(Object.keys(saved).sort()).toEqual(["prefs", "v"]);
    expect(saved.prefs).toEqual(MIXED);
  });

  it("8. storage unavailable on read returns defaults without throwing", () => {
    store.getItem.mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => loadComfort()).not.toThrow();
    expect(loadComfort()).toEqual(ALL_PREFER);
    vi.stubGlobal("window", undefined);
    expect(loadComfort()).toEqual(ALL_PREFER);
    expect(saveComfort(MIXED)).toEqual({ ok: false, reason: "unavailable" });
    expect(clearComfort()).toBe(false);
  });

  it("9. storage unavailable on write returns ok:false without throwing", () => {
    store.setItem.mockImplementation(() => {
      throw new Error("quota");
    });
    expect(saveComfort(MIXED)).toEqual({ ok: false, reason: "unavailable" });
    expect(setComfortAnswer("quiet", "yes")).toEqual({ ok: false, reason: "unavailable" });
  });

  it("10. requestedAccommodations returns only yes fields", () => {
    expect(requestedAccommodations(MIXED)).toEqual(["stepFree", "quiet"]);
    const allNo = Object.fromEntries(Object.keys(MIXED).map((k) => [k, "no"])) as ComfortPrefs;
    expect(requestedAccommodations(allNo)).toEqual([]);
    expect(requestedAccommodations(ALL_PREFER)).toEqual([]);
  });

  it("11. loadComfort never writes", () => {
    const cases = [null, JSON.stringify({ v: 1, prefs: MIXED }), "{bad", JSON.stringify({ v: 2, prefs: {} })];
    for (const c of cases) {
      if (c == null) store.map.delete(COMFORT_KEY);
      else store.map.set(COMFORT_KEY, c);
      loadComfort();
    }
    expect(store.setItem).not.toHaveBeenCalled();
    expect(store.removeItem).not.toHaveBeenCalled();
  });

  it("12. wipeEverything removes nsh.comfort", () => {
    saveComfort(MIXED);
    expect(store.map.has(COMFORT_KEY)).toBe(true);
    wipeEverything();
    expect(store.map.has(COMFORT_KEY)).toBe(false);
  });

  it("13. device-only boundary", () => {
    const root = join(process.cwd(), "src");
    const own = readFileSync(join(root, "lib/comfort.ts"), "utf8");
    expect(own).not.toMatch(/\bfetch\s*\(/);
    expect(own).not.toMatch(/createServerFn/);
    expect(own).not.toMatch(/^\s*import\s/m);
    expect(own).not.toMatch(/require\(/);

    const files: string[] = [];
    const walk = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) walk(p);
        else if (/\.(ts|tsx|js|jsx)$/.test(n)) files.push(p);
      }
    };
    walk(root);
    const allowed = new Set(["lib/comfort.ts", "__tests__/comfort.test.ts"]);
    const offenders = files.filter((f) => {
      if (allowed.has(relative(root, f).replace(/\\/g, "/"))) return false;
      const t = readFileSync(f, "utf8");
      return /\/comfort["']/.test(t) || t.includes("nsh.comfort");
    });
    expect(offenders).toEqual([]);

    for (const f of ["lib/ai-payload.ts", "lib/analytics.functions.ts"]) {
      const t = readFileSync(join(root, f), "utf8");
      expect(t).not.toMatch(/\/comfort["']/);
      expect(t).not.toContain("nsh.comfort");
    }
  });
});
