import { ManageSubscription } from "@/components/ManageSubscription";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, Crown, Map, RotateCcw } from "lucide-react";
import { PLUS_FEATURES } from "@/lib/plus-features";
import { PLAY_STORE_URL } from "@/lib/store-links";

import { isNativeAndroid, isNativeIOS } from "@/lib/native";
import {
  MONTHLY_ID,
  YEARLY_ID,
  billingSupported,
  cachedPlus,
  checkEntitlement,
  getDiagnostics,
  loadPlans,
  probePlugin,
  purchase,
  restore,
  subscribeDiagnostics,
  watchTransactions,
  type StorePlan,
} from "@/lib/iap";
import {
  cachedAndroidPlus,
  checkAndroidEntitlement,
  getAndroidDiagnostics,
  loadAndroidPlans,
  purchaseAndroid,
  restoreAndroid,
  subscribeAndroidDiagnostics,
} from "@/lib/iap-android";

import hero from "@/assets/hero.jpg";
import {
  ActionButton,
  DisclaimerButton,
  MedicalDisclaimer,
  Screen,
  SectionTitle,
  TopBar,
} from "@/components/visual";

const FREE_TO_USE = ["Faith & quiet", "I NEED HELP NOW", "Support", "Triggers", "Before I go in", "I need to leave", "I can handle this", "Near me", "Talk me through this moment"];

export const Route = createFileRoute("/plus")({
  head: () => ({
    meta: [
      { title: "Sober Hour Plus — Protect More Than One Hour" },
      {
        name: "description",
        content:
          "Sober Hour Plus. Crisis help is always free.",
      },
      { property: "og:title", content: "Sober Hour Plus" },
      { property: "og:description", content: "Sober Hour Plus. Crisis help is always free." },
    ],
  }),
  component: Plus,
});

export const plans = [
  {
    name: "Monthly",
    productId: MONTHLY_ID,
    price: "$7.99",
    period: "/month",
    note: "billed monthly",
    webTerms:
      "$7.99/month, no free trial. Auto-renews until canceled. Google Play shows your actual offer at checkout.",
    appTerms:
      "$7.99/month, no free trial. Auto-renews until canceled. The store shows your actual offer at checkout.",
  },
  {
    name: "Yearly",
    productId: YEARLY_ID,
    price: "$48.99",
    period: "/year",
    note: "save 48%",
    best: true,
    webTerms:
      "$48.99/year. Auto-renews until canceled. Eligible new subscribers may get 7 days free. Google Play shows your actual offer at checkout.",
    appTerms:
      "$48.99/year. Auto-renews until canceled. Eligible new subscribers may get 7 days free. The store shows your actual offer at checkout.",
  },
];

type PlanDef = (typeof plans)[number];

/**
 * Terms line. Website text names Google Play; app fallback text is store-neutral.
 * In either store app the trial claim is shown only when the store (Apple or
 * Google Play) actually reports an introductory offer on that product.
 */
export function planTerms(plan: PlanDef, sp: StorePlan | undefined, native: boolean) {
  if (!native) return plan.webTerms;
  if (!sp) return plan.appTerms;
  const billed = `${sp.priceString}${plan.period}. Auto-renews until canceled.`;
  return sp.hasIntroOffer ? `7 days free, then ${billed}` : billed;
}

function Plus() {
  const [selected, setSelected] = useState(
    plans.find((p) => p.best)?.name ?? plans[0]!.name,
  );
  // Platform is resolved after mount so the server-rendered / pre-hydration pass
  // can never show the web-only Continue link inside the native iOS app.
  const [native, setNative] = useState<boolean | null>(null);
  const [store, setStore] = useState<Record<string, StorePlan>>({});
  const [storeError, setStoreError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [plus, setPlus] = useState(false);
  const [diagTick, setDiagTick] = useState(0);

  // Android (Google Play) is tracked separately so the iOS path stays unchanged.
  const [android, setAndroid] = useState(false);

  useEffect(() => {
    const isIOS = isNativeIOS();
    const isAndroid = !isIOS && isNativeAndroid();
    setAndroid(isAndroid);
    setNative(isIOS);
    if (isIOS) setPlus(cachedPlus());
    if (isAndroid) setPlus(cachedAndroidPlus());
  }, []);

  // Diagnostics live in a plain array, so the screen subscribes to redraw as
  // entries arrive (testing only; removed before App Store review).
  useEffect(() => subscribeDiagnostics(() => setDiagTick((n) => n + 1)), []);
  useEffect(() => subscribeAndroidDiagnostics(() => setDiagTick((n) => n + 1)), []);

  // Android only: load Google Play plans and verify entitlement via the server.
  useEffect(() => {
    if (!android) return;
    let alive = true;
    void checkAndroidEntitlement().then((active) => alive && setPlus(active));
    void (async () => {
      try {
        const loaded = await loadAndroidPlans();
        if (!alive) return;
        const mapped: Record<string, StorePlan> = {};
        if (loaded.monthly) mapped[MONTHLY_ID] = loaded.monthly;
        if (loaded.yearly) mapped[YEARLY_ID] = loaded.yearly;
        setStore(mapped);
        if (!loaded.monthly || !loaded.yearly)
          setStoreError("We couldn't load the plans from Google Play. Please try again later.");
      } catch {
        if (alive)
          setStoreError("We couldn't load the plans from Google Play. Please try again later.");
      }
    })();
    const onResume = () => {
      if (document.visibilityState === "visible")
        void checkAndroidEntitlement().then((active) => alive && setPlus(active));
    };
    document.addEventListener("visibilitychange", onResume);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", onResume);
    };
  }, [android]);

  // Native iOS only: load Apple's products and read current entitlement silently.
  useEffect(() => {
    if (native === null) return;
    const isIOS = native === true;
    if (!isIOS) return;
    let alive = true;
    void (async () => {
      void watchTransactions((active) => alive && setPlus(active));
      void checkEntitlement().then((active) => alive && setPlus(active));
      await probePlugin();
      if (!(await billingSupported())) {
        if (alive) setStoreError("Purchases aren't available on this device right now.");
        return;
      }
      try {
        const loaded = await loadPlans();
        if (!alive) return;
        setStore(loaded);
        const missing = plans.filter((p) => !loaded[p.productId]);
        if (missing.length)
          setStoreError("We couldn't load the plans from Apple. Please try again later.");
      } catch {
        if (alive)
          setStoreError("We couldn't load the plans from Apple. Please try again later.");
      }
    })();
    // Silent re-check when the app comes back to the foreground — never interactive.
    const onResume = () => {
      if (document.visibilityState === "visible")
        void checkEntitlement().then((active) => alive && setPlus(active));
    };
    document.addEventListener("visibilitychange", onResume);
    return () => {
      alive = false;
      document.removeEventListener("visibilitychange", onResume);
    };
  }, [native]);

  const selectedPlan = plans.find((p) => p.name === selected) ?? plans[0]!;
  const selectedStore = store[selectedPlan.productId];
  // True inside either store app (iOS or Android); the web keeps its /profile link.
  const isNative = native === true || android;

  async function onContinueAndroid() {
    if (Object.keys(store).length === 0 && !storeError) {
      setNotice("Google Play purchase options are still loading. Please try again.");
      return;
    }
    if (!selectedStore) {
      setNotice("This Google Play subscription option is not available right now. Please try again.");
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const result = await purchaseAndroid(selectedPlan.productId === YEARLY_ID ? "yearly" : "monthly");
      if (result.status === "cancelled") {
        setNotice(null);
        return;
      }
      if (result.status === "success") {
        setPlus(true);
        setNotice("You're on Sober Hour Plus. Thank you.");
        return;
      }
      if (result.status === "pending") {
        setNotice("Waiting for Google Play to finish the purchase.");
        return;
      }
      setNotice(result.message);
    } catch {
      setNotice("Google Play couldn't complete that purchase.");
    } finally {
      setBusy(false);
    }
  }

  async function onContinue() {
    if (android) return onContinueAndroid();
    if (!isNative) return;

    // The Continue tap must never be silently swallowed. If Apple's product data
    // is not ready yet, tell the user exactly that and stay on Plus.
    if (Object.keys(store).length === 0 && !storeError) {
      setNotice("Apple purchase options are still loading. Please try again.");
      return;
    }
    if (storeError) {
      setNotice("Apple purchase options are temporarily unavailable. Please try again.");
      return;
    }
    if (!selectedStore) {
      setNotice("This Apple subscription option is not available right now. Please try again.");
      return;
    }

    setBusy(true);
    setNotice(null);
    try {
      const result = await purchase(selectedPlan.productId);

      // User cancelled the Apple purchase sheet: terminal branch. Stay on Plus —
      // no navigation, no entitlement change, no success state.
      if (result.status === "cancelled") {
        setNotice(null);
        return;
      }

      if (result.status === "success") {
        setPlus(true);
        setNotice("You're on Sober Hour Plus. Thank you.");
        return;
      }
      if (result.status === "pending") {
        // Apple has not completed the transaction — no entitlement granted.
        setNotice("Waiting for approval from Apple.");
        return;
      }
      setNotice(result.message);
    } catch {
      setNotice("Apple couldn't complete that purchase.");
    } finally {
      // "Working…" always clears, even if a native call never settles cleanly.
      setBusy(false);
    }
  }

  async function onRestore() {
    if (android) {
      setBusy(true);
      setNotice(null);
      try {
        const result = await restoreAndroid();
        if (result.status === "active") {
          setPlus(true);
          setNotice("Your subscription is active. Plus is unlocked.");
        } else if (result.status === "none") {
          setPlus(false);
          setNotice("No active subscription found.");
        } else {
          setNotice("We couldn't reach Google Play. Please try again.");
        }
      } catch {
        setNotice("We couldn't reach Google Play. Please try again.");
      } finally {
        setBusy(false);
      }
      return;
    }
    setBusy(true);
    setNotice(null);
    try {
      const result = await restore();
      if (result.status === "active") {
        setPlus(true);
        setNotice("Your subscription is active. Plus is unlocked.");
      } else if (result.status === "none") {
        setNotice("No active subscription found.");
      } else {
        setNotice("We couldn't reach Apple. Please try again.");
      }
    } catch {
      setNotice("We couldn't reach Apple. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const diagnostics = android ? getAndroidDiagnostics() : isNative ? getDiagnostics() : [];

  return (
    <Screen>
      <TopBar title="Sober Hour Plus" />

      <div className="px-5 pb-3">
        <DisclaimerButton />
      </div>

      <section className="relative mx-5 overflow-hidden rounded-3xl">
        <img
          src={hero}
          alt="Alcohol-free drink at sunset"
          loading="lazy" decoding="async"
          className="h-52 w-full object-cover"
        />
        <div className="absolute inset-0 scrim" />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <div className="flex items-center gap-2">
            <Crown className="size-5 text-accent" />
            <p className="text-lg font-semibold">Sober Hour Plus</p>
          </div>
          <p className="mt-1 text-xs text-muted-foreground">
            Build the life you want to be present for — one hour at a time.
          </p>
        </div>
      </section>

      <SectionTitle>What you get</SectionTitle>
      <div className="grid gap-2.5 px-5">
        {PLUS_FEATURES.map(({ id, label }) => (
          <div key={id} className="flex items-center gap-3 rounded-2xl bg-surface p-3.5">
            <Map className="size-5 text-primary" />
            <span className="flex-1 text-sm">{label}</span>
            <Check className="size-4 text-accent" />
          </div>
        ))}
      </div>
      <p className="px-5 pt-3 text-xs text-muted-foreground">
        Crisis help is always free. Many tools are free to use.
      </p>

      <SectionTitle>Free to use</SectionTitle>
      <ul className="grid gap-2 px-5 text-sm">
        {FREE_TO_USE.map((label) => (
          <li key={label} className="flex items-center gap-3 rounded-2xl bg-surface p-3">
            <Check className="size-4 shrink-0 text-accent" />
            <span>{label}</span>
          </li>
        ))}
      </ul>

      <SectionTitle>Pick a plan</SectionTitle>
      <div className="grid grid-cols-2 gap-3 px-5">
        {plans.map((p) => {
          const sp = store[p.productId];
          // On native iOS the App Store's own localized price is authoritative.
          const price = isNative ? (sp?.priceString ?? "—") : p.price;
          const terms = planTerms(p, sp, isNative);
          return (
            <button
              key={p.name}
              type="button"
              aria-pressed={selected === p.name}
              disabled={isNative && !sp}
              onClick={() => setSelected(p.name)}
              className={
                selected === p.name
                  ? "rounded-2xl grad-warm p-4 text-left text-accent-foreground"
                  : "rounded-2xl bg-surface p-4 text-left disabled:opacity-60"
              }
            >
              <p className="text-xs font-semibold uppercase">{p.name}</p>
              {/* Billed price is the most prominent text on the paywall (Apple 3.1.2(c)). */}
              <p className="mt-1 font-display text-3xl leading-none font-bold">
                {price}
                <span className="text-sm font-medium opacity-80">{p.period}</span>
              </p>
              <p className="mt-0.5 text-[10px] opacity-70 uppercase">{p.note}</p>
              <p className="mt-2 text-[11px] leading-snug opacity-80">{terms}</p>
            </button>
          );
        })}
      </div>

      <div className="px-5 pt-6">
        {native === null ? (
          // Platform not resolved yet: never render the web-only /profile link.
          <div className="pointer-events-none opacity-60">
            <ActionButton tone="warm" icon={Crown}>
              Continue
            </ActionButton>
          </div>
        ) : isNative ? (
          <>
            <ActionButton
              tone="warm"
              icon={Crown}
              onClick={() => {
                if (!busy) {
                  setDiagTick((n) => n + 1);
                  void onContinue();
                }
              }}
            >
              {busy ? "Working…" : plus ? "You're on Plus" : "Continue"}
            </ActionButton>
            <div className="pt-3">
              <ActionButton
                tone="quiet"
                icon={RotateCcw}
                onClick={() => {
                  if (!busy) void onRestore();
                }}
              >
                Restore purchases
              </ActionButton>
            </div>
            <div className="pt-3">
              <ManageSubscription />
            </div>
            {storeError ? (
              <p className="pt-3 text-center text-[11px] text-destructive">{storeError}</p>
            ) : null}
            {notice ? (
              <p className="pt-3 text-center text-[11px] text-muted-foreground">
                {notice}
              </p>
            ) : null}
          </>
        ) : (
          <>
            <p className="pb-3 text-center text-sm">
              Sober Hour Plus is available in the Next Sober Hour Android app
            </p>
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl grad-warm px-5 py-3 font-semibold text-accent-foreground"
            >
              <Crown className="size-5" />
              Get it on Google Play
            </a>
            <div className="pt-3">
              <ManageSubscription />
            </div>
          </>
        )}
        {native === null || isNative ? (
          // Until the platform is known, show the store-neutral app wording.
          <p className="pt-3 text-center text-[11px] text-muted-foreground">
            {planTerms(selectedPlan, selectedStore, true)} By continuing you agree to the{" "}
            <Link to="/terms" className="underline">
              Terms of use
            </Link>
            .
          </p>
        ) : (
          <p className="pt-3 text-center text-[11px] text-muted-foreground">
            {planTerms(selectedPlan, selectedStore, isNative)}{" "}
            <Link to="/terms" className="underline">
              Terms of use
            </Link>
          </p>
        )}
      </div>

      <MedicalDisclaimer className="px-5 pt-6" />
    </Screen>
  );
}
