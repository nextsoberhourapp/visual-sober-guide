import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { isNativeAndroid, isNativeIOS } from "@/lib/native";
import { MAIN_TAB_PATHS, WELCOME_SEEN_KEY, welcomeCopy as c } from "@/lib/help-copy";

export function shouldShowWelcome(storage: Pick<Storage, "getItem"> | null, path: string) {
  if (!storage) return false;
  if (!(MAIN_TAB_PATHS as readonly string[]).includes(path)) return false;
  try {
    return storage.getItem(WELCOME_SEEN_KEY) !== "1";
  } catch {
    return false;
  }
}

/** Mark seen as soon as it appears, so Android Back never makes it return. */
export function markWelcomeSeen(storage: Pick<Storage, "setItem"> | null) {
  try {
    storage?.setItem(WELCOME_SEEN_KEY, "1");
  } catch {
    /* ignore */
  }
}

export function showWelcomeAgain() {
  try {
    window.localStorage.removeItem(WELCOME_SEEN_KEY);
  } catch {
    /* ignore */
  }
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
    if (shouldShowWelcome(ls, path)) {
      markWelcomeSeen(ls);
      setOpen(true);
    }
  }, [path, open]);

  if (!open) return null;
  const close = () => setOpen(false);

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
        </div>
      </div>
    </div>
  );
}
