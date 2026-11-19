import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  deletePlan,
  getPlan,
  listPlans,
  markPlanUsed,
  PLANS_KEY,
  savePlan,
  type SavePlanInput,
} from "@/lib/saved-plans";
import { wipeEverything } from "@/lib/wipe";

let store: Map<string, string>;
let blocked = false;
const ls = {
  get length() {
    return store.size;
  },
  key: (i: number) => [...store.keys()][i] ?? null,
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => {
    if (blocked) throw new Error("QuotaExceededError");
    store.set(k, v);
  },
  removeItem: (k: string) => void store.delete(k),
};

beforeEach(() => {
  store = new Map();
  blocked = false;
  const g = globalThis as unknown as Record<string, unknown>;
  g["localStorage"] = ls;
  g["window"] = { localStorage: ls };
});
afterEach(() => {
  const g = globalThis as unknown as Record<string, unknown>;
  delete g["localStorage"];
  delete g["window"];
});

const input = (over: Partial<SavePlanInput> = {}): SavePlanInput => ({
  name: "Game night",
  windowLabel: "Tonight",
  minutes: 60,
  ideas: [
    { title: "Walk the block", caption: "Fresh air" },
    { title: "Call a friend", caption: "Talk it out" },
  ],
  drink: { name: "Arnold Palmer", build: "Half iced tea + half lemonade" },
  ...over,
});

describe("saved plans storage", () => {
  it("1. save, list, get and delete round trip", () => {
    const r = savePlan(input());
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(listPlans().map((p) => p.id)).toEqual([r.plan.id]);
    expect(getPlan(r.plan.id)?.name).toBe("Game night");
    expect(deletePlan(r.plan.id)).toBe(true);
    expect(listPlans()).toEqual([]);
    expect(getPlan(r.plan.id)).toBeNull();
  });

  it("2. the 21st save returns limit and keeps all 20", () => {
    for (let i = 0; i < 20; i += 1) expect(savePlan(input({ name: `P${i}` })).ok).toBe(true);
    expect(savePlan(input({ name: "P20" }))).toEqual({ ok: false, reason: "limit" });
    const names = listPlans().map((p) => p.name);
    expect(names).toHaveLength(20);
    for (let i = 0; i < 20; i += 1) expect(names).toContain(`P${i}`);
  });

  it("3. name trimmed to 40 characters, empty name gets the default", () => {
    const long = savePlan(input({ name: `   ${"x".repeat(60)}   ` }));
    expect(long.ok && long.plan.name).toBe("x".repeat(40));
    const empty = savePlan(input({ name: "   " }));
    expect(empty.ok && empty.plan.name).toBe("My plan · Tonight");
  });

  it("4. no trusted contact name or phone anywhere in storage", () => {
    store.set("nsh.profile", JSON.stringify({ contacts: [{ id: "c1", name: "Jess Rivera", role: "Sister", phone: "555-201-7788" }] }));
    // Even if a caller passes extra fields, they are not stored.
    savePlan({ ...input(), person: { name: "Jess Rivera", phone: "555-201-7788" } } as unknown as SavePlanInput);
    const raw = store.get(PLANS_KEY)!;
    expect(raw).not.toContain("Jess");
    expect(raw).not.toContain("555");
    expect(raw).not.toContain("phone");
  });

  it("5. no place fields and no image URLs are stored", () => {
    savePlan({
      ...input(),
      ideas: [{ title: "Coffee", caption: "Warm up", image: "/assets/coffee.jpg", placeId: "ChIJ123" }],
      drink: { name: "Shirley Temple", build: "Ginger ale + grenadine", image: "https://x.test/d.jpg" },
      places: [{ id: "ChIJ999", name: "Blue Cafe", address: "1 Main St", mapsUri: "https://maps.google.com/?cid=1" }],
    } as unknown as SavePlanInput);
    const raw = store.get(PLANS_KEY)!;
    for (const bad of ["image", "jpg", "http", "ChIJ", "placeId", "places", "address", "Blue Cafe", "mapsUri"]) {
      expect(raw).not.toContain(bad);
    }
  });

  it("6. corrupt JSON gives an empty list; bad entries are skipped", () => {
    store.set(PLANS_KEY, "{not json");
    expect(listPlans()).toEqual([]);
    const good = { id: "a", name: "Good", createdAt: 1, lastUsedAt: 1, windowLabel: "Tonight", minutes: 60, ideas: [], drink: null };
    store.set(PLANS_KEY, JSON.stringify({ v: 1, plans: [good, null, 7, { id: 3 }, { ...good, id: "b", minutes: "x" }] }));
    expect(listPlans().map((p) => p.id)).toEqual(["a"]);
  });

  it("7. blocked storage returns an error result without crashing", () => {
    blocked = true;
    expect(savePlan(input())).toEqual({ ok: false, reason: "error" });
  });

  it("8. markPlanUsed updates lastUsedAt and the list order", () => {
    const a = savePlan(input({ name: "A" }));
    const b = savePlan(input({ name: "B" }));
    if (!a.ok || !b.ok) throw new Error("save failed");
    const before = getPlan(a.plan.id)!.lastUsedAt;
    expect(markPlanUsed(a.plan.id)).toBe(true);
    expect(getPlan(a.plan.id)!.lastUsedAt).toBeGreaterThan(before);
    expect(listPlans()[0]!.name).toBe("A");
    expect(markPlanUsed(b.plan.id)).toBe(true);
    expect(listPlans()[0]!.name).toBe("B");
  });

  it("9. wipeEverything removes nsh.plans", () => {
    savePlan(input());
    store.set("other.app", "keep");
    expect(store.has(PLANS_KEY)).toBe(true);
    wipeEverything();
    expect(store.has(PLANS_KEY)).toBe(false);
    expect(store.get("other.app")).toBe("keep");
  });
});
