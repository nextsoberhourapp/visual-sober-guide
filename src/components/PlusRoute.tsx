import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { LinkButton, Screen } from "@/components/visual";
import { cachedAccess, checkAccess, type AccessLevel } from "@/lib/access";
import { hasFreePass } from "@/lib/free-pass";
import { isNativeAndroid, isNativeIOS } from "@/lib/native";
import { PLUS_PREVIEWS } from "@/lib/plus-previews";
import { PLAY_STORE_URL } from "@/lib/store-links";

export const PLUS_CHECK_TIMEOUT_MS = 20_000;
type Feature = keyof typeof PLUS_PREVIEWS;

/** Real check; if it errors or takes longer than the timeout, the last confirmed status. */
export function resolvePlusLevel(timeoutMs = PLUS_CHECK_TIMEOUT_MS): Promise<AccessLevel> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(cachedAccess().level), timeoutMs);
    checkAccess()
      .then((s) => s.level)
      .catch(() => cachedAccess().level)
      .then((l) => {
        clearTimeout(timer);
        resolve(l);
      });
  });
}

/** Wraps a paid screen. Never shows content from a cached "plus" before the check finishes. */
export function PlusRoute({ feature, children }: { feature: Feature; children: ReactNode }) {
  const location = useLocation();
  const pass = hasFreePass(location.pathname, location.state);
  const [level, setLevel] = useState<AccessLevel | null>(null);

  useEffect(() => {
    if (pass) return;
    let alive = true;
    void resolvePlusLevel().then((l) => {
      if (alive) setLevel(l);
    });
    return () => {
      alive = false;
    };
  }, [pass]);

  return (
    <PlusRouteView feature={feature} pass={pass} level={level}>
      {children}
    </PlusRouteView>
  );
}

export function PlusRouteView({
  feature,
  pass,
  level,
  children,
}: {
  feature: Feature;
  pass: boolean;
  level: AccessLevel | null;
  children: ReactNode;
}) {
  if (pass || level === "plus") return <>{children}</>;
  if (level === null) {
    return (
      <Screen>
        <div data-plus-route="checking" aria-busy="true" className="mx-5 mt-16 min-h-40 rounded-3xl bg-surface" />
      </Screen>
    );
  }
  const preview = PLUS_PREVIEWS[feature];
  const native = isNativeAndroid() || isNativeIOS();
  return (
    <Screen>
    <div data-plus-route={feature} className="mx-5 mt-10 space-y-4 rounded-3xl bg-surface p-5">
      <div className="flex items-center gap-2 text-primary">
        <Sparkles className="size-5 shrink-0" aria-hidden />
        <h1 className="text-xl font-semibold text-foreground">{preview.title}</h1>
      </div>
      <p className="text-base leading-relaxed text-muted-foreground">{preview.line}</p>
      {native ? (
        <LinkButton to="/plus">Unlock with Plus</LinkButton>
      ) : (
        <div className="space-y-2">
          <p className="text-base text-muted-foreground">Plus is available in the Next Sober Hour Android app.</p>
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 items-center justify-center rounded-2xl grad-calm px-4 text-base font-semibold text-primary-foreground"
          >
            Get it on Google Play
          </a>
        </div>
      )}
      <LinkButton to="/" tone="quiet">
        Back to Now
      </LinkButton>
      <Link to="/support" className="block text-center text-sm font-medium text-primary underline">
        Need help right now? Go to Support
      </Link>
    </div>
    </Screen>
  );
}
