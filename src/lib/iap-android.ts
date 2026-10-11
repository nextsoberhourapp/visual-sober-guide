// Android Google Play subscriptions via @capgo/native-purchases.
// Plus is granted only after the server verifies the token with Google.
import { Capacitor } from "@capacitor/core";
import { isNativeAndroid } from "./native";
import { verifyPlaySubscription } from "./play-billing.functions";
import type { PurchaseOutcome, StorePlan } from "./iap";

export const ANDROID_PRODUCT_ID = "next_sober_hour_plus";
export const ANDROID_MONTHLY_PLAN = "monthly";
export const ANDROID_YEARLY_PLAN = "yearly";
export const ANDROID_YEARLY_TRIAL_OFFER = "yearly-free-trial";

export type AndroidPlanKey = "monthly" | "yearly";
type Entry = { offerToken: string; priceString: string };
let catalog: { monthly?: Entry; yearlyTrial?: Entry; yearly?: Entry } = {};

const CACHE_KEY = "nsh.plus.android";
export function cachedAndroidPlus(): boolean {
  try {
    return localStorage.getItem(CACHE_KEY) === "1";
  } catch {
    return false;
  }
}
function setCache(active: boolean) {
  try {
    if (active) localStorage.setItem(CACHE_KEY, "1");
    else localStorage.removeItem(CACHE_KEY);
  } catch {}
}

// Android-only testing diagnostics. Purchase tokens are never logged.
type DiagEntry = { marker: string; details: string; time: number };
let log: DiagEntry[] = [];
const listeners = new Set<() => void>();
export function subscribeAndroidDiagnostics(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
export function getAndroidDiagnostics(): readonly DiagEntry[] {
  return log;
}
function diag(marker: string, details?: unknown) {
  const s = details == null ? "" : typeof details === "string" ? details : JSON.stringify(details);
  log = [...log, { marker, details: s, time: Date.now() }];
  // eslint-disable-next-line no-console
  console.log(`[NSH-PLAY] ${marker}`, s);
  listeners.forEach((cb) => cb());
}

async function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      p,
      new Promise<never>((_, rej) => {
        timer = setTimeout(() => rej(new Error(`${label} timed out after ${ms}ms`)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

// Plugin proxy is wrapped in a plain object so no Promise boundary swallows it.
type Mod = typeof import("@capgo/native-purchases");
let pluginPromise: Promise<{ plugin: Mod["NativePurchases"]; SUBS: Mod["PURCHASE_TYPE"]["SUBS"] }> | undefined;
function load() {
  pluginPromise ??= import("@capgo/native-purchases").then((m) => ({
    plugin: m.NativePurchases,
    SUBS: m.PURCHASE_TYPE.SUBS,
  }));
  return pluginPromise;
}

const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** Loads Google Play entries for next_sober_hour_plus, keyed by our plan names. */
export async function loadAndroidPlans(): Promise<Partial<Record<AndroidPlanKey, StorePlan>>> {
  if (!isNativeAndroid()) return {};
  diag("PLAY_PLUGIN_AVAILABLE", { available: Capacitor.isPluginAvailable("NativePurchases") });
  const { plugin, SUBS } = await load();
  let products;
  try {
    ({ products } = await withTimeout(
      plugin.getProducts({ productIdentifiers: [ANDROID_PRODUCT_ID], productType: SUBS }),
      15000,
      "getProducts",
    ));
  } catch (e) {
    diag("PLAY_PRODUCTS_RETURNED", { count: 0, error: errMsg(e) });
    throw e;
  }
  const next: typeof catalog = {};
  for (const p of products ?? []) {
    if (!p.offerToken) continue;
    const e = { offerToken: p.offerToken, priceString: p.priceString };
    // Android subs: identifier = base plan ID, planIdentifier = product ID.
    if (p.identifier === ANDROID_MONTHLY_PLAN) {
      if (!next.monthly || !p.offerId) next.monthly = e;
    } else if (p.identifier === ANDROID_YEARLY_PLAN) {
      if (p.offerId === ANDROID_YEARLY_TRIAL_OFFER) next.yearlyTrial = e;
      else if (!p.offerId) next.yearly = e;
    }
  }
  catalog = next;
  diag("PLAY_PRODUCTS_RETURNED", {
    count: products?.length ?? 0,
    entries: (products ?? []).map((p) => ({ id: p.identifier, offer: p.offerId ?? null })),
    monthly: !!next.monthly,
    yearly: !!next.yearly,
    yearlyTrial: !!next.yearlyTrial,
  });
  const out: Partial<Record<AndroidPlanKey, StorePlan>> = {};
  if (next.monthly)
    out.monthly = { id: "monthly", priceString: next.monthly.priceString, hasIntroOffer: false };
  const yearlyAny = next.yearly ?? next.yearlyTrial;
  if (yearlyAny)
    out.yearly = { id: "yearly", priceString: yearlyAny.priceString, hasIntroOffer: !!next.yearlyTrial };
  return out;
}

// Per-token dedupe (this session): tokens the server confirmed active, and
// verifications currently running, so one token is never checked twice at once.
const verifiedTokens = new Set<string>();
const inFlight = new Map<string, Promise<boolean | null>>();

/** true = entitled, false = Google says not entitled, null = couldn't verify. */
function serverVerify(purchaseToken: string): Promise<boolean | null> {
  const running = inFlight.get(purchaseToken);
  if (running) return running;
  const p = serverVerifyOnce(purchaseToken).then((ok) => {
    if (ok === true) verifiedTokens.add(purchaseToken);
    return ok;
  });
  inFlight.set(purchaseToken, p);
  void p.finally(() => inFlight.delete(purchaseToken));
  return p;
}

async function serverVerifyOnce(purchaseToken: string): Promise<boolean | null> {
  try {
    const r = await verifyPlaySubscription({ data: { purchaseToken } });
    diag("PLAY_SERVER_VERIFY", { active: r.active, state: r.state, basePlan: r.basePlan, error: r.error });
    if (r.active) return true;
    if (!r.error || r.error === "no_matching_item") return false;
    return null;
  } catch (e) {
    diag("PLAY_SERVER_VERIFY", { error: errMsg(e) });
    return null;
  }
}

/**
  * Polls Google Play + server on a timer (no app-return signal). Resolves
  * "verified" only on a server-confirmed active subscription; "unconfirmed"
  * after 20s. The timeout is a UI escape hatch, never proof of cancellation.
  */
function waitForVerifiedEntitlement() {
  let done = false;
  let checking = false;
  let resolve!: (r: "verified" | "pending" | "unconfirmed") => void;
  const promise = new Promise<"verified" | "pending" | "unconfirmed">((r) => (resolve = r));
  const check = async () => {
    if (done || checking) return;
    checking = true;
    try {
      const r = await probeAndroidEntitlement();
      if (done) return;
      if (r === "active") {
        done = true;
        resolve("verified");
      } else if (r === "pending") {
        done = true;
        resolve("pending");
      }
      // "none" and "unknown": keep checking.
    } finally {
      checking = false;
    }
  };
  const poll = setInterval(() => void check(), 8000);
  const timeout = setTimeout(() => {
    if (!done) {
      done = true;
      resolve("unconfirmed");
    }
  }, 20000);
  return {
    promise,
    stop() {
      done = true;
      clearInterval(poll);
      clearTimeout(timeout);
    },
  };
}

const UNCONFIRMED_MESSAGE =
  "Google Play hasn't confirmed a purchase yet. If you completed it, tap Restore purchases.";

/** After the 20s message: a late, server-confirmed purchase still saves Plus. */
async function handleLatePurchase(
  purchaseCall: Promise<{ purchaseState?: string; purchaseToken?: string }>,
  planKey: AndroidPlanKey,
) {
  try {
    const tx = await purchaseCall;
    if (tx?.purchaseState !== "1" || !tx.purchaseToken) return;
    // Same token already confirmed, or being verified right now: skip.
    if (verifiedTokens.has(tx.purchaseToken) || inFlight.has(tx.purchaseToken)) return;
    if ((await serverVerify(tx.purchaseToken)) === true) {
      setCache(true);
      diag("PLAY_RESULT_SUCCESS", { planKey, via: "late_purchase" });
    }
  } catch {
    /* late rejection: nothing to do */
  }
}

/** Four-way read: "active" only when the server confirms an active subscription. */
async function probeAndroidEntitlement(): Promise<"active" | "pending" | "none" | "unknown"> {
  try {
    const { plugin, SUBS } = await load();
    const { purchases } = await withTimeout(
      plugin.getPurchases({ productType: SUBS }),
      15000,
      "getPurchases",
    );
    const list = purchases ?? [];
    const purchased = list.filter((t) => t.purchaseState === "1" && t.purchaseToken);
    let unknown = false;
    let pending = list.some((t) => t.purchaseState !== "1");
    for (const t of purchased) {
      const ok = await serverVerify(t.purchaseToken!);
      if (ok === true) {
        setCache(true);
        return "active";
      }
      if (ok === null) unknown = true;
      else pending = true;
    }
    if (unknown) return "unknown";
    return pending ? "pending" : "none";
  } catch {
    return "unknown";
  }
}

export async function purchaseAndroid(planKey: AndroidPlanKey): Promise<PurchaseOutcome> {
  if (!isNativeAndroid()) return { status: "error", message: "Purchases are only available in the app." };
  const entry = planKey === "monthly" ? catalog.monthly : (catalog.yearlyTrial ?? catalog.yearly);
  if (!entry?.offerToken) {
    diag("PLAY_PURCHASE_START", { planKey, error: "no entry/offerToken from Google" });
    return { status: "error", message: "This Google Play plan isn't available right now." };
  }
  diag("PLAY_PURCHASE_START", {
    planKey,
    offer: planKey === "yearly" && entry === catalog.yearlyTrial ? ANDROID_YEARLY_TRIAL_OFFER : "base",
  });
  try {
    const { plugin, SUBS } = await load();
    const purchaseCall = plugin.purchaseProduct({
      productIdentifier: ANDROID_PRODUCT_ID,
      planIdentifier: planKey,
      offerToken: entry.offerToken,
      productType: SUBS,
      isConsumable: false,
      autoAcknowledgePurchases: false,
    });
    // The native call can fail to settle after Google finishes. If so, a
    // server-verified active subscription is treated as success.
    const fallback = waitForVerifiedEntitlement();
    const winner = await Promise.race([
      purchaseCall.then((tx) => ({ kind: "tx" as const, tx })),
      fallback.promise.then((r) => ({ kind: r })),
    ]).finally(() => fallback.stop());
    if (winner.kind === "verified") {
      purchaseCall.catch(() => {});
      diag("PLAY_RESULT_SUCCESS", { planKey, via: "entitlement_recheck" });
      return { status: "success", productId: ANDROID_PRODUCT_ID };
    }
    if (winner.kind === "pending") {
      purchaseCall.catch(() => {});
      diag("PLAY_RESULT_PENDING", { via: "entitlement_recheck" });
      return { status: "pending" };
    }
    if (winner.kind === "unconfirmed") {
      void handleLatePurchase(purchaseCall, planKey);
      diag("PLAY_RESULT_UNCONFIRMED", { reason: "purchase call did not settle" });
      return { status: "error", message: UNCONFIRMED_MESSAGE };
    }
    if (winner.kind !== "tx") return { status: "error", message: "Google Play couldn't complete that purchase." };
    const tx = winner.tx;
    if (tx?.purchaseState !== "1") {
      diag("PLAY_RESULT_PENDING", { purchaseState: tx?.purchaseState });
      return { status: "pending" };
    }
    if (!tx.purchaseToken) {
      diag("PLAY_RESULT_ERROR", { reason: "no purchaseToken" });
      return { status: "error", message: "We couldn't confirm that purchase with Google Play." };
    }
    const ok = await serverVerify(tx.purchaseToken);
    if (ok === true) {
      setCache(true);
      diag("PLAY_RESULT_SUCCESS", { planKey });
      return { status: "success", productId: ANDROID_PRODUCT_ID };
    }
    if (ok === false) return { status: "pending" };
    return {
      status: "error",
      message: "We couldn't verify that purchase yet. Tap Restore purchases in a moment.",
    };
  } catch (e) {
    const m = errMsg(e);
    if (/cancel/i.test(m)) {
      diag("PLAY_RESULT_CANCELLED", { message: m });
      return { status: "cancelled" };
    }
    if (/pending/i.test(m)) {
      diag("PLAY_RESULT_PENDING", { message: m });
      return { status: "pending" };
    }
    if (/not purchased/i.test(m)) {
      const r = await probeAndroidEntitlement();
      if (r === "active") {
        diag("PLAY_RESULT_SUCCESS", { planKey, via: "not_purchased_recheck" });
        return { status: "success", productId: ANDROID_PRODUCT_ID };
      }
      if (r === "pending") {
        diag("PLAY_RESULT_PENDING", { via: "not_purchased_recheck" });
        return { status: "pending" };
      }
      if (r === "none") {
        // Not completed: clear the spinner quietly (the Plus screen handles this status silently).
        diag("PLAY_RESULT_NOT_COMPLETED", {});
        return { status: "cancelled" };
      }
      diag("PLAY_RESULT_UNCONFIRMED", { via: "not_purchased_recheck" });
      return { status: "error", message: UNCONFIRMED_MESSAGE };
    }
    diag("PLAY_RESULT_ERROR", { message: m });
    return { status: "error", message: "Google Play couldn't complete that purchase." };
  }
}

/** Reads Google Play purchases and verifies each on the server. */
export async function checkAndroidEntitlement(): Promise<boolean> {
  if (!isNativeAndroid()) return false;
  try {
    const { plugin, SUBS } = await load();
    const { purchases } = await withTimeout(
      plugin.getPurchases({ productType: SUBS }),
      15000,
      "getPurchases",
    );
    const tokens = (purchases ?? [])
      .filter((t) => t.purchaseState === "1" && t.purchaseToken)
      .map((t) => t.purchaseToken!);
    diag("PLAY_PURCHASES_FOUND", { count: tokens.length });
    let unknown = false;
    for (const tok of tokens) {
      const ok = await serverVerify(tok);
      if (ok === true) {
        setCache(true);
        return true;
      }
      if (ok === null) unknown = true;
    }
    if (unknown) return cachedAndroidPlus();
    setCache(false);
    return false;
  } catch (e) {
    diag("PLAY_PURCHASES_FOUND", { error: errMsg(e) });
    return cachedAndroidPlus();
  }
}

export async function restoreAndroid(): Promise<{ status: "active" | "none" | "error" }> {
  if (!isNativeAndroid()) return { status: "none" };
  try {
    return (await checkAndroidEntitlement()) ? { status: "active" } : { status: "none" };
  } catch {
    return { status: "error" };
  }
}
