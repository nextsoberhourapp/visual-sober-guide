/** Light / Dark / System appearance. Stored only on this device, never sent anywhere. */
export type Appearance = "light" | "dark" | "system";

export const APPEARANCE_KEY = "nsh.appearance";
/** Key names (never values) that show this phone already used the app before appearance existed. */
export const EXISTING_INSTALL_KEYS = ["nsh.migrations.places-v1", "nsh.profile"] as const;
export const THEME_COLORS = { dark: "#1a1f26", light: "#f7f4ef" } as const;

function isAppearance(v: unknown): v is Appearance {
  return v === "light" || v === "dark" || v === "system";
}

export function getAppearance(): Appearance {
  if (typeof window === "undefined") return "system";
  try {
    const v = window.localStorage.getItem(APPEARANCE_KEY);
    return isAppearance(v) ? v : "system";
  } catch {
    return "system";
  }
}

export function resolveAppearance(a: Appearance): "light" | "dark" {
  if (a !== "system") return a;
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  } catch {
    return "dark";
  }
}

export function applyAppearance(a: Appearance = getAppearance()) {
  if (typeof document === "undefined") return;
  const mode = resolveAppearance(a);
  const el = document.documentElement;
  el.classList.remove("light", "dark");
  el.classList.add(mode);
  el.style.colorScheme = mode;
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute("content", THEME_COLORS[mode]));
}

export function setAppearance(a: Appearance) {
  try {
    window.localStorage.setItem(APPEARANCE_KEY, a);
  } catch {
    /* ignore */
  }
  applyAppearance(a);
}

/** Re-apply when the phone's setting changes, only while the choice is System. */
export function watchSystemAppearance(): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return () => {};
  const mql = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => {
    if (getAppearance() === "system") applyAppearance("system");
  };
  mql.addEventListener?.("change", onChange);
  return () => mql.removeEventListener?.("change", onChange);
}

/**
 * Inline <head> script, runs before first paint and before any app code.
 * One-time: if no appearance is saved, existing installs (by key name only) get
 * "dark" to keep today's look; fresh installs get "system".
 */
export const APPEARANCE_INIT_SCRIPT = `(function(){try{var s=localStorage,k=${JSON.stringify(
  APPEARANCE_KEY,
)},a=s.getItem(k);if(a===null){var e=${JSON.stringify(
  EXISTING_INSTALL_KEYS,
)}.some(function(n){return s.getItem(n)!==null});a=e?"dark":"system";s.setItem(k,a)}else if(a!=="light"&&a!=="dark"&&a!=="system"){a="system"}var m=a==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):a,d=document.documentElement;d.classList.remove("light","dark");d.classList.add(m);d.style.colorScheme=m;var c=document.querySelector('meta[name="theme-color"]');if(c)c.setAttribute("content",m==="light"?${JSON.stringify(
  THEME_COLORS.light,
)}:${JSON.stringify(THEME_COLORS.dark)})}catch(_){}})();`;
