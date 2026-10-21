import { beforeEach, describe, expect, it } from "vitest";
import { fakeStorage } from "./helpers/storage";
import {
  APPEARANCE_INIT_SCRIPT,
  APPEARANCE_KEY,
  THEME_COLORS,
  applyAppearance,
  getAppearance,
  initialAppearance,
  setAppearance,
  watchSystemAppearance,
} from "@/lib/appearance";
import { wipeEverything, wipeSession } from "@/lib/wipe";
import { readFileSync } from "node:fs";

let osDark = false;
let listeners: (() => void)[] = [];
let store: Map<string, string>;

function fakeDom() {
  const classes = new Set<string>();
  const meta = { content: "#1a1f26", setAttribute: (_: string, v: string) => (meta.content = v) };
  const el = {
    classList: {
      add: (c: string) => classes.add(c),
      remove: (...c: string[]) => c.forEach((x) => classes.delete(x)),
    },
    style: { colorScheme: "" },
  };
  const g = globalThis as Record<string, unknown>;
  g["document"] = {
    documentElement: el,
    querySelector: () => meta,
    querySelectorAll: () => [meta],
  };
  const w = g["window"] as Record<string, unknown>;
  const mm = () => ({
    get matches() {
      return osDark;
    },
    addEventListener: (_: string, f: () => void) => listeners.push(f),
    removeEventListener: () => {},
  });
  w["matchMedia"] = mm;
  g["matchMedia"] = mm;
  g["localStorage"] = w["localStorage"];
  return { classes, meta };
}

function runInit() {
  new Function(APPEARANCE_INIT_SCRIPT)();
}

beforeEach(() => {
  osDark = false;
  listeners = [];
  store = fakeStorage();
});

describe("appearance", () => {
  it("fresh install starts on System and follows the phone", () => {
    const { classes } = fakeDom();
    runInit();
    expect(store.get(APPEARANCE_KEY)).toBe("system");
    expect(classes.has("light")).toBe(true);
    osDark = true;
    runInit();
    expect(classes.has("dark")).toBe(true);
  });

  it("existing install keeps Dark, by key name only", () => {
    store = fakeStorage({ "nsh.migrations.places-v1": "done" });
    fakeDom();
    runInit();
    expect(store.get(APPEARANCE_KEY)).toBe("dark");
    store = fakeStorage({ "nsh.profile": "{}" });
    fakeDom();
    runInit();
    expect(store.get(APPEARANCE_KEY)).toBe("dark");
  });

  it("explicit choice overrides the phone and sets theme-color", () => {
    const { classes, meta } = fakeDom();
    osDark = true;
    setAppearance("light");
    expect(classes.has("light")).toBe(true);
    expect(meta.content).toBe(THEME_COLORS.light);
    expect([...store.keys()]).toEqual([APPEARANCE_KEY]);
    osDark = false;
    setAppearance("dark");
    expect(classes.has("dark")).toBe(true);
    expect(meta.content).toBe(THEME_COLORS.dark);
  });

  it("invalid stored value is treated as missing and reruns the rule", () => {
    store = fakeStorage({ [APPEARANCE_KEY]: "neon", "nsh.profile": "{}" });
    let dom = fakeDom();
    runInit();
    expect(store.get(APPEARANCE_KEY)).toBe("dark");
    expect(dom.classes.has("dark")).toBe(true);
    store = fakeStorage({ [APPEARANCE_KEY]: "neon" });
    dom = fakeDom();
    runInit();
    expect(store.get(APPEARANCE_KEY)).toBe("system");
    expect(dom.classes.has("light")).toBe(true);
  });

  it("any other nsh.* key name means existing; other keys do not", () => {
    for (const k of ["nsh.ai-consent", "nsh.drinkFavorites", "nsh.beta"]) {
      store = fakeStorage({ [k]: "x" });
      fakeDom();
      runInit();
      expect(store.get(APPEARANCE_KEY)).toBe("dark");
    }
    store = fakeStorage({ "sb-auth-token": "x", other: "y" });
    fakeDom();
    runInit();
    expect(store.get(APPEARANCE_KEY)).toBe("system");
    expect(initialAppearance(null, [APPEARANCE_KEY])).toBe("system");
    expect(initialAppearance("bogus", ["nsh.wins"])).toBe("dark");
    expect(initialAppearance("light", ["nsh.wins"])).toBe("light");
  });

  it("existing check never reads other values", () => {
    const m = fakeStorage({ "nsh.profile": "{}", "nsh.wins": "[]" });
    const ls = (globalThis as unknown as { window: { localStorage: Record<string, unknown> } })
      .window.localStorage;
    const read: string[] = [];
    const orig = ls["getItem"] as (k: string) => string | null;
    ls["getItem"] = (k: string) => (read.push(k), orig(k));
    store = m;
    fakeDom();
    runInit();
    expect(read).toEqual([APPEARANCE_KEY]);
  });

  it("startup script never throws without storage", () => {
    fakeDom();
    const g = globalThis as Record<string, unknown>;
    g["localStorage"] = undefined;
    expect(() => runInit()).not.toThrow();
  });

  it("phone changes re-apply only while on System", () => {
    const { classes } = fakeDom();
    setAppearance("system");
    watchSystemAppearance();
    osDark = true;
    listeners.forEach((f) => f());
    expect(classes.has("dark")).toBe(true);
    setAppearance("light");
    osDark = false;
    listeners.forEach((f) => f());
    osDark = true;
    listeners.forEach((f) => f());
    expect(classes.has("light")).toBe(true);
    applyAppearance();
    expect(classes.has("light")).toBe(true);
  });

  it("after Delete Everything + reload the next launch is fresh (System)", async () => {
    store = fakeStorage({ "nsh.profile": "{}", "nsh.migrations.places-v1": "1", [APPEARANCE_KEY]: "dark" });
    fakeDom();
    let reloaded = false;
    await wipeSession(
      { cancelQueries: async () => {}, clear: () => {} },
      () => {
        reloaded = true;
        expect([...store.keys()].filter((k) => k.startsWith("nsh."))).toEqual([]);
      },
    );
    expect(reloaded).toBe(true);
    const dom = fakeDom();
    runInit();
    expect(store.get(APPEARANCE_KEY)).toBe("system");
    expect(dom.classes.has("light")).toBe(true);
  });

  it("Delete Everything removes the appearance choice", () => {
    fakeDom();
    setAppearance("dark");
    wipeEverything();
    expect(store.has(APPEARANCE_KEY)).toBe(false);
    expect(getAppearance()).toBe("system");
  });
});

// ---- colors: parse tokens from styles.css and check them numerically ----
const css = readFileSync("src/styles.css", "utf8");
function block(sel: string) {
  const i = css.indexOf(sel + " {");
  return css.slice(i, css.indexOf("}", i));
}
const dark = block(":root");
const light = block(":root.light");
function tok(b: string, name: string): number[] {
  const m = b.match(new RegExp(`--${name}:\\s*oklch\\(([^)]+)\\)`));
  if (!m) throw new Error("missing " + name);
  const [l, c, h, , a] = m[1]!.replace("/", " / ").split(/\s+/).filter(Boolean);
  return [Number(l), Number(c), Number(h), a ? parseFloat(a) / 100 : 1];
}
function oklchToLinear([L, C, H]: number[]): number[] {
  const a = C! * Math.cos((H! * Math.PI) / 180), b = C! * Math.sin((H! * Math.PI) / 180);
  const l = (L! + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L! - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L! - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((x) => Math.min(1, Math.max(0, x)));
}
const enc = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
const hex = (lin: number[]) =>
  "#" + lin.map((x) => Math.round(enc(x) * 255).toString(16).padStart(2, "0")).join("");
const lum = (c: number[]) => 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
const ratio = (a: number[], b: number[]) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
};
function color(b: string, name: string, over?: number[]) {
  const t = tok(b, name);
  const lin = oklchToLinear(t);
  const alpha = t[3]!;
  if (alpha === 1 || !over) return lin;
  return lin.map((v, i) => v * alpha + over[i]! * (1 - alpha));
}

describe("appearance colors", () => {
  it("theme-color hex equals each theme's --background", () => {
    expect(hex(color(dark, "background"))).toBe(THEME_COLORS.dark);
    expect(hex(color(light, "background"))).toBe(THEME_COLORS.light);
  });

  for (const [name, b] of [["dark", dark], ["light", light]] as const) {
    it(`${name}: text and placeholder pairs reach 4.5:1`, () => {
      const pairs: [string, string][] = [
        ["foreground", "background"], ["foreground", "card"],
        ["muted-foreground", "background"], ["muted-foreground", "card"],
        ["primary-foreground", "primary"], ["accent-foreground", "accent"],
        ["secondary-foreground", "secondary"], ["warm", "background"], ["warm", "card"],
        ["primary", "background"],
      ];
      for (const [fg, bg] of pairs) {
        expect(ratio(color(b, fg), color(b, bg)), `${fg} on ${bg}`).toBeGreaterThanOrEqual(4.5);
      }
    });
    it(`${name}: focus ring and input border reach 3:1`, () => {
      for (const bg of ["background", "card"]) {
        const base = color(b, bg);
        expect(ratio(color(b, "ring"), base), `ring on ${bg}`).toBeGreaterThanOrEqual(3);
        expect(ratio(color(b, "input", base), base), `input on ${bg}`).toBeGreaterThanOrEqual(3);
      }
    });
  }
});
