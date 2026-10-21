/** Light / Dark / System appearance. Stored only on this device, never sent anywhere. */
export type Appearance = "light" | "dark" | "system";

export const APPEARANCE_KEY = "nsh.appearance";
/** Any key name with this prefix (except APPEARANCE_KEY) means an existing install. Names only, never values. */
export const APP_KEY_PREFIX = "nsh.";
/** sRGB hex of --background in each theme (src/styles.css); a test keeps them in sync. */
export const THEME_COLORS = { dark: "#0e141c", light: "#f8f5ef" } as const;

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

/**
 * The one theme-color tag. It is owned by the startup script, not by route head
 * metadata, so hydration never adds a second copy.
 */
function themeColorMeta(): Element | null {
  const all = document.querySelectorAll('meta[name="theme-color"]');
  for (let i = 1; i < all.length; i++) all[i]!.remove();
  let m = all[0] ?? null;
  if (!m && document.head) {
    m = document.createElement("meta");
    m.setAttribute("name", "theme-color");
    document.head.appendChild(m);
  }
  return m;
}

export function applyAppearance(a: Appearance = getAppearance()) {
  if (typeof document === "undefined") return;
  const mode = resolveAppearance(a);
  const el = document.documentElement;
  el.classList.remove("light", "dark");
  el.classList.add(mode);
  el.style.colorScheme = mode;
  themeColorMeta()?.setAttribute("content", THEME_COLORS[mode]);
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

/** Migration rule, mirrored exactly by APPEARANCE_INIT_SCRIPT. */
export function initialAppearance(saved: string | null, keyNames: readonly string[]): Appearance {
  if (isAppearance(saved)) return saved;
  const existing = keyNames.some((n) => n !== APPEARANCE_KEY && n.startsWith(APP_KEY_PREFIX));
  return existing ? "dark" : "system";
}

/**
 * Inline <head> script, runs before first paint and before any app code.
 * If no valid appearance is saved, any other nsh.* key name (names only) means an
 * existing install and gets "dark" to keep today's look; otherwise "system".
 */
export const APPEARANCE_INIT_SCRIPT = `(function(){try{var s=localStorage,k=${JSON.stringify(
  APPEARANCE_KEY,
)},p=${JSON.stringify(APP_KEY_PREFIX)},a=s.getItem(k);if(a!=="light"&&a!=="dark"&&a!=="system"){var e=false;for(var i=0;i<s.length;i++){var n=s.key(i);if(n&&n!==k&&n.indexOf(p)===0){e=true;break}}a=e?"dark":"system";s.setItem(k,a)}var m=a==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):a,d=document.documentElement;d.classList.remove("light","dark");d.classList.add(m);d.style.colorScheme=m;var c=document.querySelector('meta[name="theme-color"]');if(!c){c=document.createElement("meta");c.setAttribute("name","theme-color");document.head.appendChild(c)}c.setAttribute("content",m==="light"?${JSON.stringify(
  THEME_COLORS.light,
)}:${JSON.stringify(THEME_COLORS.dark)})}catch(_){}})();`;
