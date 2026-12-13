import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearTimerDrink, clearTimerDrinkAfterExit, loadTimerDrink, saveTimerDrink, TIMER_DRINK_KEY } from "@/lib/timer-drink";
import { buildDrink, drinks } from "@/lib/drinks";

let memory: Map<string, string>;
beforeEach(() => {
  memory = new Map();
  vi.stubGlobal("window", { location: { pathname: "/hour" }, sessionStorage: {
    getItem: (key: string) => memory.get(key) ?? null,
    setItem: (key: string, value: string) => memory.set(key, value),
    removeItem: (key: string) => memory.delete(key),
  } });
});
afterEach(() => vi.unstubAllGlobals());

describe("temporary timer drink recipe", () => {
  it("keeps the recipe through effect reconnections on /hour and clears it on a real route exit", () => {
    saveTimerDrink(drinks[0]!);
    clearTimerDrinkAfterExit();
    expect(loadTimerDrink(drinks[0]!.name)).not.toBeNull();
    window.location.pathname = "/profile";
    clearTimerDrinkAfterExit();
    expect(loadTimerDrink(drinks[0]!.name)).toBeNull();
  });
  it("shows the selected catalog recipe only for an exact activity-name match", () => {
    const drink = drinks[0]!;
    saveTimerDrink(drink);
    expect(loadTimerDrink(drink.name)).toEqual({ name: drink.name, ingredients: drink.ingredients, steps: drink.steps });
    expect(loadTimerDrink(drink.name.toLowerCase())).toBeNull();
    expect(loadTimerDrink(`${drink.name} `)).toBeNull();
  });
  it("shows a custom recipe using juice wording, without saving other drink data", () => {
    const drink = buildDrink("Cranberry", "Mint", "Club soda");
    saveTimerDrink(drink);
    expect(Object.keys(JSON.parse(memory.get(TIMER_DRINK_KEY)!))).toEqual(["name", "ingredients", "steps"]);
    expect(loadTimerDrink(drink.name)?.steps).toContain("Add 4 oz cranberry juice.");
  });
  it("hides a mismatched drink and a non-drink activity", () => {
    saveTimerDrink(drinks[0]!);
    expect(loadTimerDrink("Arnold Palmer")).toBeNull();
    expect(loadTimerDrink("Walk around the block")).toBeNull();
  });
  it("shows nothing when no drink was saved or the link has no activity", () => {
    expect(loadTimerDrink("Shirley Temple")).toBeNull();
    saveTimerDrink(drinks[0]!);
    expect(loadTimerDrink(undefined)).toBeNull();
  });
  it("older favorites without recipe fields do not reuse a previous recipe", () => {
    saveTimerDrink(drinks[0]!);
    saveTimerDrink({ name: "Old custom drink" });
    expect(loadTimerDrink("Old custom drink")).toBeNull();
    expect(loadTimerDrink(drinks[0]!.name)).toBeNull();
  });
  it("ingredients-only simple drinks still have a recipe", () => {
    saveTimerDrink({ name: "Coffee", ingredients: ["1 cup prepared coffee"] });
    expect(loadTimerDrink("Coffee")).toEqual({ name: "Coffee", ingredients: ["1 cup prepared coffee"], steps: [] });
  });
  it("ignores invalid JSON and malformed recipe fields without throwing", () => {
    for (const value of ["{broken", "null", "42", JSON.stringify({ name: "Tea", ingredients: "water", steps: [7] })]) {
      memory.set(TIMER_DRINK_KEY, value);
      expect(loadTimerDrink("Tea")).toBeNull();
    }
  });
  it("blocked storage never prevents the timer handoff", () => {
    const blocked = () => { throw new Error("blocked"); };
    vi.stubGlobal("window", { sessionStorage: { getItem: blocked, setItem: blocked, removeItem: blocked } });
    expect(() => saveTimerDrink(drinks[0]!)).not.toThrow();
    expect(loadTimerDrink(drinks[0]!.name)).toBeNull();
    expect(() => clearTimerDrink()).not.toThrow();
  });
  it("clears temporary recipe data without removing unrelated session data", () => {
    memory.set("other.app", "keep");
    saveTimerDrink(drinks[0]!);
    clearTimerDrink();
    expect([...memory.entries()]).toEqual([["other.app", "keep"]]);
    expect(loadTimerDrink(drinks[0]!.name)).toBeNull();
  });
  it("is safe without a browser", () => {
    vi.stubGlobal("window", undefined);
    expect(() => saveTimerDrink(drinks[0]!)).not.toThrow();
    expect(loadTimerDrink(drinks[0]!.name)).toBeNull();
    expect(() => clearTimerDrink()).not.toThrow();
  });
});