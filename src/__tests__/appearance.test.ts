import { beforeEach, describe, expect, it } from "vitest";
import { fakeStorage } from "./helpers/storage";
import {
  APPEARANCE_INIT_SCRIPT,
  APPEARANCE_KEY,
  THEME_COLORS,
  applyAppearance,
  getAppearance,
  setAppearance,
  watchSystemAppearance,
} from "@/lib/appearance";
import { wipeEverything } from "@/lib/wipe";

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

  it("invalid stored value falls back to System without migrating", () => {
    store = fakeStorage({ [APPEARANCE_KEY]: "neon", "nsh.profile": "{}" });
    const { classes } = fakeDom();
    runInit();
    expect(getAppearance()).toBe("system");
    expect(classes.has("light")).toBe(true);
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

  it("Delete Everything removes the appearance choice", () => {
    fakeDom();
    setAppearance("dark");
    wipeEverything();
    expect(store.has(APPEARANCE_KEY)).toBe(false);
    expect(getAppearance()).toBe("system");
  });
});
