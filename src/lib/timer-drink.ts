/** Temporary, tab-only handoff. No catalog, access, analytics or timer dependency. */
export type TimerDrink = { name: string; ingredients?: string[]; steps?: string[] };
export const TIMER_DRINK_KEY = "nsh.timerDrink";

export function clearTimerDrink() {
  if (typeof window === "undefined") return;
  try { window.sessionStorage.removeItem(TIMER_DRINK_KEY); } catch { /* optional storage */ }
}

/** React can disconnect effects while still showing /hour; that is not an exit. */
export function clearTimerDrinkAfterExit() {
  if (typeof window !== "undefined" && window.location.pathname !== "/hour") clearTimerDrink();
}

export function saveTimerDrink(drink: TimerDrink) {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(TIMER_DRINK_KEY, JSON.stringify({
      name: drink.name,
      ...(drink.ingredients ? { ingredients: drink.ingredients } : {}),
      ...(drink.steps ? { steps: drink.steps } : {}),
    }));
  } catch { clearTimerDrink(); }
}

export function loadTimerDrink(activity: string | undefined): TimerDrink | null {
  if (typeof window === "undefined" || !activity) return null;
  try {
    const raw = window.sessionStorage.getItem(TIMER_DRINK_KEY);
    if (!raw) return null;
    const drink: unknown = JSON.parse(raw);
    if (!drink || typeof drink !== "object" || !("name" in drink) || drink.name !== activity) return null;
    const strings = (value: unknown): value is string[] => Array.isArray(value) && value.every(item => typeof item === "string");
    const ingredients = "ingredients" in drink && strings(drink.ingredients) ? drink.ingredients : [];
    const steps = "steps" in drink && strings(drink.steps) ? drink.steps : [];
    if (!ingredients.length && !steps.length) return null;
    return { name: activity, ingredients, steps };
  } catch { return null; }
}