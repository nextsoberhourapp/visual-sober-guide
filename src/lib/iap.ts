// Native iOS in-app subscriptions (Apple StoreKit 2 via @capgo/native-purchases).
// Everything here is guarded by isNativeIOS() and dynamically imported, so the web
// and Android builds never load the plugin and keep their current behaviour.
import { isNativeIOS } from "./native";

export const MONTHLY_ID = "com.mmlegacyholdings.nextsoberhour.monthly";
export const YEARLY_ID = "com.mmlegacyholdings.nextsoberhour.yearly";
export const APPROVED_IDS = [MONTHLY_ID, YEARLY_ID] as const;

export type StorePlan = {
  id: string;
  /** Apple's localized, formatted price, e.g. "$7.99". */
  priceString: string;
  /** True only when Apple reports an introductory (free trial) offer. */
  hasIntroOffer: boolean;
};

export type PurchaseOutcome =
  | { status: "success"; productId: string }
  | { status: "cancelled" }
  | { status: "pending" }
  | { status: "error"; message: string };

// Local cache is only used to avoid UI flicker; Apple is always the source of truth.
const CACHE_KEY = "nsh.plus.cache";

export function cachedPlus(): boolean {
  if (typeof localStorage === "undefined") return false;
  try {
    return localStorage.getItem(CACHE_KEY) === "1";
  } catch {
    return false;
  }
}

function setCachedPlus(active: boolean) {
  if (typeof localStorage === "undefined") return;
  try {
    if (active) localStorage.setItem(CACHE_KEY, "1");
    else localStorage.removeItem(CACHE_KEY);
  } catch {
    // Storage unavailable — entitlement still comes from Apple each time.
  }
}

async function plugin() {
  const mod = await import("@capgo/native-purchases");
  return mod.NativePurchases;
}

export async function billingSupported(): Promise<boolean> {
  if (!isNativeIOS()) return false;
  try {
    const { isBillingSupported } = await (await plugin()).isBillingSupported();
    return !!isBillingSupported;
  } catch {
    return false;
  }
}

/** Loads both approved subscriptions from Apple, matched back by product identifier. */
export async function loadPlans(): Promise<Record<string, StorePlan>> {
  if (!isNativeIOS()) return {};
  const { products } = await (await plugin()).getProducts({
    productIdentifiers: [...APPROVED_IDS],
  });
  const out: Record<string, StorePlan> = {};
  for (const p of products ?? []) {
    if (!APPROVED_IDS.includes(p.identifier as (typeof APPROVED_IDS)[number])) continue;
    out[p.identifier] = {
      id: p.identifier,
      priceString: p.priceString,
      // type 0 = introductory offer (free trial / intro price) per StoreKit.
      hasIntroOffer: !!p.introductoryPrice && p.introductoryPrice.type === 0,
    };
  }
  return out;
}

type Tx = {
  productIdentifier?: string;
  isActive?: boolean;
  subscriptionState?: string;
  expirationDate?: string;
  revocationDate?: string;
  purchaseState?: string;
};

function isActiveSub(tx: Tx): boolean {
  if (!tx.productIdentifier) return false;
  if (!APPROVED_IDS.includes(tx.productIdentifier as (typeof APPROVED_IDS)[number]))
    return false;
  if (tx.revocationDate) return false;
  if (tx.subscriptionState) {
    return (
      tx.subscriptionState === "subscribed" ||
      tx.subscriptionState === "inGracePeriod" ||
      tx.subscriptionState === "inBillingRetryPeriod"
    );
  }
  if (tx.isActive === true) return true;
  if (tx.expirationDate) return new Date(tx.expirationDate).getTime() > Date.now();
  return false;
}

/**
 * Silent, non-interactive entitlement read. Safe on launch/resume — it never shows
 * an App Store sign-in or restore prompt.
 */
export async function checkEntitlement(): Promise<boolean> {
  if (!isNativeIOS()) return false;
  try {
    const { purchases } = await (await plugin()).getPurchases({
      onlyCurrentEntitlements: true,
    });
    const active = (purchases ?? []).some((t) => isActiveSub(t as Tx));
    setCachedPlus(active);
    return active;
  } catch {
    return cachedPlus();
  }
}

function looksCancelled(message: string) {
  return /cancel/i.test(message);
}

function looksPending(message: string) {
  return /pending|defer|approval/i.test(message);
}

/** Starts Apple's purchase sheet for one of the two approved subscriptions. */
export async function purchase(productId: string): Promise<PurchaseOutcome> {
  if (!isNativeIOS())
    return { status: "error", message: "Purchases are only available in the app." };
  if (!APPROVED_IDS.includes(productId as (typeof APPROVED_IDS)[number]))
    return { status: "error", message: "That plan isn't available right now." };
  try {
    const tx = (await (
      await plugin()
    ).purchaseProduct({ productIdentifier: productId })) as Tx;

    if (tx?.purchaseState === "0") return { status: "pending" };
    if (tx?.productIdentifier !== productId)
      return { status: "error", message: "We couldn't confirm that purchase with Apple." };

    // Apple's current entitlement state decides access, not the raw result.
    const active = await checkEntitlement();
    if (!active) return { status: "pending" };
    return { status: "success", productId };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    if (looksCancelled(message)) return { status: "cancelled" };
    if (looksPending(message)) return { status: "pending" };
    return { status: "error", message: "Apple couldn't complete that purchase." };
  }
}

/** User-initiated restore. Never called automatically. */
export async function restore(): Promise<
  { status: "active" } | { status: "none" } | { status: "error" }
> {
  if (!isNativeIOS()) return { status: "none" };
  try {
    await (await plugin()).restorePurchases();
    return (await checkEntitlement()) ? { status: "active" } : { status: "none" };
  } catch {
    return { status: "error" };
  }
}

// One StoreKit transaction-update listener for the whole app session.
let listenerReady = false;

export async function watchTransactions(onChange: (active: boolean) => void) {
  if (!isNativeIOS() || listenerReady) return;
  listenerReady = true;
  try {
    const p = await plugin();
    await p.addListener("transactionUpdated", () => {
      void checkEntitlement().then(onChange);
    });
    await p.addListener("transactionVerificationFailed", () => {
      // Unverified transactions never grant access.
      void checkEntitlement().then(onChange);
    });
  } catch {
    listenerReady = false;
  }
}
