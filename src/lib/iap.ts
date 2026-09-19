// Native iOS in-app subscriptions (Apple StoreKit 2 via @capgo/native-purchases).
// Everything here is guarded by isNativeIOS() and dynamically imported, so the web
// and Android builds never load the plugin and keep their current behaviour.
import { Capacitor } from "@capacitor/core";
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

// ---------------------------------------------------------------------------
// Temporary safe diagnostics (native iOS only). No receipts, tokens, account,
// payment, or personal data are ever logged. Removed before App Store review.
// ---------------------------------------------------------------------------
type DiagEntry = { marker: string; details: string; time: number };
let diagLog: DiagEntry[] = [];

// Listeners let the Plus screen re-render as entries arrive; the array itself
// is not reactive, so without this the block can stay invisible on device.
const diagListeners = new Set<() => void>();

export function subscribeDiagnostics(cb: () => void): () => void {
  diagListeners.add(cb);
  return () => diagListeners.delete(cb);
}

export function getDiagnostics(): readonly DiagEntry[] {
  return diagLog;
}

export function clearDiagnostics() {
  diagLog = [];
  diagListeners.forEach((cb) => cb());
}

/** Rejects if a native call never settles, so the UI can never hang silently. */
async function withTimeout<T>(p: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      p,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

function diag(marker: string, details?: unknown) {
  const safe =
    details == null
      ? ""
      : typeof details === "string"
        ? details
        : JSON.stringify(details, (key, value) => {
            // Never let a stray receipt/token slip in.
            if (typeof value === "string" && value.length > 120) return value.slice(0, 120) + "…";
            return value;
          });
  const entry: DiagEntry = { marker, details: safe, time: Date.now() };
  diagLog = [...diagLog, entry];
  // eslint-disable-next-line no-console
  console.log(`[NSH-IAP] ${marker}`, safe);
  diagListeners.forEach((cb) => cb());
}

// The Capacitor plugin proxy is never the resolved value of a Promise — it is
// always wrapped in a plain object, so no async boundary can swallow the call.
let pluginPromise: Promise<{
  plugin: typeof import("@capgo/native-purchases")["NativePurchases"];
}> | undefined;

function loadNativePurchases() {
  pluginPromise ??= import("@capgo/native-purchases").then((mod) => ({
    plugin: mod.NativePurchases,
  }));
  return pluginPromise;
}

/**
 * Read-only plugin probe: is NativePurchases registered in this binary, and does
 * its native side actually answer? Runs before the billing check so the three
 * diagnostics lines appear in order. Never throws — every outcome is recorded.
 * No store, no account, no network.
 */
export async function probePlugin() {
  try {
    const available = Capacitor.isPluginAvailable("NativePurchases");
    diag("IAP_PLUGIN_AVAILABLE", { available });
    if (!available) {
      // Don't attempt the native call — but always emit the same three lines.
      diag("IAP_PLUGIN_VERSION", { skipped: "NativePurchases unavailable" });
      return;
    }
    try {
      const { version } = await withTimeout(
        (async () => {
          const { plugin } = await loadNativePurchases();
          return plugin.getPluginVersion();
        })(),
        5000,
        "getPluginVersion",
      );
      diag("IAP_PLUGIN_VERSION", { version });
    } catch (e) {
      diag("IAP_PLUGIN_VERSION", {
        error: e instanceof Error ? e.name : "unknown",
        message: e instanceof Error ? e.message : String(e),
      });
    }

    // Storefront identity: which App Store country this device is billing in.
    try {
      const { countryCode, storefrontId } = await withTimeout(
        (async () => {
          const { plugin } = await loadNativePurchases();
          return plugin.getStorefront();
        })(),
        5000,
        "getStorefront",
      );
      diag("IAP_STOREFRONT", { countryCode, storefrontId });
    } catch (e) {
      diag("IAP_STOREFRONT", {
        error: e instanceof Error ? e.name : "unknown",
        message: e instanceof Error ? e.message : String(e),
      });
    }

    // App transaction identity: proves which binary/environment StoreKit sees
    // (environment "Sandbox" under TestFlight). The signed JWS is never logged.
    try {
      const { appTransaction } = await withTimeout(
        (async () => {
          const { plugin } = await loadNativePurchases();
          return plugin.getAppTransaction();
        })(),
        5000,
        "getAppTransaction",
      );
      diag("IAP_APP_TRANSACTION", {
        bundleId: appTransaction?.bundleId,
        appVersion: appTransaction?.appVersion,
        environment: appTransaction?.environment,
        originalAppVersion: appTransaction?.originalAppVersion,
      });
    } catch (e) {
      diag("IAP_APP_TRANSACTION", {
        error: e instanceof Error ? e.name : "unknown",
        message: e instanceof Error ? e.message : String(e),
      });
    }

    // Sequential single-product probes — strictly one at a time, never
    // Promise.all (the plugin's native billing client does not support
    // concurrent getProduct queries).
    const probeSingle = async (marker: string, productId: string) => {
      try {
        const { product } = await withTimeout(
          (async () => {
            const { plugin } = await loadNativePurchases();
            return plugin.getProduct({ productIdentifier: productId });
          })(),
          10000,
          `getProduct(${productId})`,
        );
        if (product?.identifier) {
          diag(marker, {
            found: true,
            identifier: product.identifier,
            priceString: product.priceString,
          });
        } else {
          diag(marker, {
            found: false,
            resolved: product
              ? { identifier: product.identifier, priceString: product.priceString }
              : null,
          });
        }
      } catch (e) {
        diag(marker, {
          found: false,
          error: e instanceof Error ? e.name : "unknown",
          message: e instanceof Error ? e.message : String(e),
        });
      }
    };
    await probeSingle("IAP_MONTHLY_SINGLE_PRODUCT", MONTHLY_ID);
    await probeSingle("IAP_YEARLY_SINGLE_PRODUCT", YEARLY_ID);
  } catch (e) {
    diag("IAP_PLUGIN_VERSION", {
      error: e instanceof Error ? e.name : "unknown",
      message: e instanceof Error ? e.message : String(e),
    });
  }
}

export async function billingSupported(): Promise<boolean> {
  if (!isNativeIOS()) {
    diag("IAP_BILLING_SUPPORTED", { supported: false, reason: "not native iOS" });
    return false;
  }
  try {
    const { isBillingSupported } = await withTimeout(
      (async () => {
        const { plugin } = await loadNativePurchases();
        return plugin.isBillingSupported();
      })(),
      10000,
      "isBillingSupported",
    );
    diag("IAP_BILLING_SUPPORTED", { supported: !!isBillingSupported });
    return !!isBillingSupported;
  } catch (e) {
    diag("IAP_BILLING_SUPPORTED", {
      supported: false,
      error: e instanceof Error ? e.name : "unknown",
      message: e instanceof Error ? e.message : String(e),
    });
    return false;
  }
}

/** Loads both approved subscriptions from Apple, matched back by product identifier. */
export async function loadPlans(): Promise<Record<string, StorePlan>> {
  if (!isNativeIOS()) {
    diag("IAP_PRODUCT_REQUEST", { requested: APPROVED_IDS, reason: "not native iOS" });
    return {};
  }
  diag("IAP_PRODUCT_REQUEST", { requested: APPROVED_IDS });
  try {
    const { products } = await withTimeout(
      (async () => {
        const { plugin } = await loadNativePurchases();
        return plugin.getProducts({
          productIdentifiers: [...APPROVED_IDS],
        });
      })(),
      15000,
      "getProducts",
    );
    const out: Record<string, StorePlan> = {};
    const returnedIds: string[] = [];
    for (const p of products ?? []) {
      returnedIds.push(p.identifier);
      if (!APPROVED_IDS.includes(p.identifier as (typeof APPROVED_IDS)[number])) continue;
      out[p.identifier] = {
        id: p.identifier,
        priceString: p.priceString,
        // type 0 = introductory offer (free trial / intro price) per StoreKit.
        hasIntroOffer: !!p.introductoryPrice && p.introductoryPrice.type === 0,
      };
    }
    diag("IAP_PRODUCTS_RETURNED", {
      count: products?.length ?? 0,
      returnedIds,
      matchedIds: Object.keys(out),
      monthlyFound: !!out[MONTHLY_ID],
      yearlyFound: !!out[YEARLY_ID],
    });
    return out;
  } catch (e) {
    diag("IAP_PRODUCTS_RETURNED", {
      count: 0,
      returnedIds: [],
      matchedIds: [],
      monthlyFound: false,
      yearlyFound: false,
      error: e instanceof Error ? e.name : "unknown",
      message: e instanceof Error ? e.message : String(e),
    });
    throw e;
  }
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
    const { plugin } = await loadNativePurchases();
    const { purchases } = await plugin.getPurchases({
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
  if (!isNativeIOS()) {
    diag("IAP_PURCHASE_START", { productId, error: "not native iOS" });
    return { status: "error", message: "Purchases are only available in the app." };
  }
  if (!APPROVED_IDS.includes(productId as (typeof APPROVED_IDS)[number])) {
    diag("IAP_PURCHASE_START", { productId, error: "not approved id" });
    return { status: "error", message: "That plan isn't available right now." };
  }
  diag("IAP_PURCHASE_START", { productId });
  try {
    const { plugin } = await loadNativePurchases();
    const tx = (await plugin.purchaseProduct({ productIdentifier: productId })) as Tx;

    if (tx?.purchaseState === "0") {
      diag("IAP_RESULT_PENDING", { productId, purchaseState: tx.purchaseState });
      return { status: "pending" };
    }
    if (tx?.productIdentifier !== productId) {
      diag("IAP_RESULT_ERROR", {
        productId,
        returnedProductId: tx?.productIdentifier,
        reason: "product mismatch",
      });
      return { status: "error", message: "We couldn't confirm that purchase with Apple." };
    }

    // Apple's current entitlement state decides access, not the raw result.
    const active = await checkEntitlement();
    if (!active) {
      diag("IAP_RESULT_PENDING", { productId, reason: "entitlement not active yet" });
      return { status: "pending" };
    }
    diag("IAP_RESULT_SUCCESS", { productId });
    return { status: "success", productId };
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    if (looksCancelled(message)) {
      diag("IAP_RESULT_CANCELLED", { productId, message });
      return { status: "cancelled" };
    }
    if (looksPending(message)) {
      diag("IAP_RESULT_PENDING", { productId, message });
      return { status: "pending" };
    }
    diag("IAP_RESULT_ERROR", {
      productId,
      error: e instanceof Error ? e.name : "unknown",
      message,
    });
    return { status: "error", message: "Apple couldn't complete that purchase." };
  }
}

/** User-initiated restore. Never called automatically. */
export async function restore(): Promise<
  { status: "active" } | { status: "none" } | { status: "error" }
> {
  if (!isNativeIOS()) return { status: "none" };
  try {
    const { plugin } = await loadNativePurchases();
    await plugin.restorePurchases();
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
    const { plugin } = await loadNativePurchases();
    await plugin.addListener("transactionUpdated", () => {
      void checkEntitlement().then(onChange);
    });
    await plugin.addListener("transactionVerificationFailed", () => {
      // Unverified transactions never grant access.
      void checkEntitlement().then(onChange);
    });
  } catch {
    listenerReady = false;
  }
}
