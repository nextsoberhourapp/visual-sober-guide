import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { isNativeAndroid, isNativeIOS } from "@/lib/native";
import { MAIN_TAB_PATHS, WELCOME_HIDDEN_KEY, LEGACY_WELCOME_SEEN_KEY, welcomeCopy as c } from "@/lib/help-copy";

type Store = Pick<Storage, "getItem">;

/** Shown at most once per app load (cold launch or refresh), never after Back or tab switches. */
let shownThisLoad = false;

export function shouldShowWelcome(storage: Store | null, path: string, alreadyShown = shownThisLoad) {
  if (alreadyShown) return false;
  if (!(MAIN_TAB_PATHS as readonly string[]).includes(path)) return false;
  try {
    return storage?.getItem(WELCOME_HIDDEN_KEY) !== "1";
  } catch {
    return true;
  }
}

/** Only the "Don't show this again" button calls this. */
export function hideWelcomeForever(storage: Pick<Storage, "setItem"> | null) {
  try {
    storage?.setItem(WELCOME_HIDDEN_KEY, "1");
  } catch {
    /* ignore */
  }
}

export function clearLegacyWelcomeKey(storage: Pick<Storage, "removeItem"> | null) {
  try {
    storage?.removeItem(LEGACY_WELCOME_SEEN_KEY);
  } catch {
    /* ignore */
  }
}

/** Help → "Show the Welcome again": clears the opt-out and lets it show now. */
export function showWelcomeAgain(storage: Pick<Storage, "removeItem"> | null = typeof window === "undefined" ? null : window.localStorage) {
  try {
    storage?.removeItem(WELCOME_HIDDEN_KEY);
  } catch {
    /* ignore */
  }
  shownThisLoad = false;
}

export function _resetWelcomeLoadForTests() {
  shownThisLoad = false;
}

export function WelcomeSheet() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [open, setOpen] = useState(false);
  // Platform resolved after mount; website wording until known.
  const [native, setNative] = useState(false);
  useEffect(() => setNative(isNativeAndroid() || isNativeIOS()), []);

  useEffect(() => {
    if (open) return;
    const ls = typeof window === "undefined" ? null : window.localStorage;
    clearLegacyWelcomeKey(ls);
    if (shouldShowWelcome(ls, path)) {
      shownThisLoad = true;
      setOpen(true);
    }
  }, [path, open]);

  if (!open) return null;
  const close = () => setOpen(false);
  const dontShow = () => {
    hideWelcomeForever(typeof window === "undefined" ? null : window.localStorage);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 backdrop-blur-sm"
    >
      <div className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-surface px-5 pt-4 pb-8 shadow-soft">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-primary px-3 py-1 text-xs font-bold tracking-wide text-primary-foreground">
            {c.label}
          </span>
          <button
            type="button"
            onClick={close}
            className="flex min-h-12 items-center gap-1 rounded-full px-3 text-sm font-semibold text-muted-foreground"
          >
            {c.skip} <X className="size-4" />
          </button>
        </div>
        <a
          href="tel:988"
          className="mt-3 flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full bg-destructive/15 px-4 py-2.5 text-sm font-semibold text-destructive"
        >
          <span className="size-2 rounded-full bg-destructive" /> {c.call988}
        </a>
        <h2 id="welcome-title" className="pt-3 text-2xl font-semibold">
          {c.title}
        </h2>
        <p className="pt-2 text-base">{c.lead}</p>
        <p className="pt-2 text-xs font-bold tracking-[0.14em] text-primary">{c.tagline}</p>
        <ul className="mt-4 space-y-2">
          {c.tabs.map((t) => (
            <li key={t.name} className="rounded-2xl bg-surface-2 p-3">
              <p className="font-semibold">{t.name}</p>
              <p className="text-sm text-muted-foreground">{t.text}</p>
            </li>
          ))}
        </ul>
        <p className="pt-4 text-sm">{native ? c.plusApp : c.plusWeb}</p>
        <p className="pt-3 text-sm text-muted-foreground">{c.helpHint}</p>
        <p className="pt-3 text-sm font-semibold">{c.needSomeone}</p>
        <Link
          to="/support"
          onClick={close}
          className="mt-1 inline-flex min-h-12 items-center text-sm font-semibold text-primary underline"
        >
          {c.goSupport}
        </Link>
        <div className="mt-4 grid gap-3">
          <Link
            to="/help"
            onClick={close}
            className="flex min-h-12 items-center justify-center rounded-full bg-surface-2 px-5 font-semibold"
          >
            {c.showMe}
          </Link>
          <button
            type="button"
            onClick={close}
            className="grad-calm min-h-12 rounded-full px-5 font-semibold text-primary-foreground"
          >
            {c.start}
          </button>
          <button
            type="button"
            onClick={dontShow}
            className="min-h-12 rounded-full px-5 text-sm font-semibold text-muted-foreground underline"
          >
            {c.dontShow}
          </button>
        </div>
      </div>
    </div>
  );
}
