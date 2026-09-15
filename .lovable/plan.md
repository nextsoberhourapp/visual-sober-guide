# Safe NativePurchases loader (web-only fix, diagnostics v4)

Fix the unsafe Capacitor plugin-loader pattern in `src/lib/iap.ts`: the current `plugin()` helper is an async function whose resolved Promise value is the Capacitor plugin proxy itself. Per the documented Capacitor behavior, passing the plugin proxy directly through a Promise/async boundary can hang before the native method is ever called — matching the TestFlight symptom (`getPluginVersion()` / `isBillingSupported()` timing out). One website publish may fix the subscription flow on the existing Build 5, with no new Apple upload.

## Changes

### 1. src/lib/iap.ts — replace the loader
Remove entirely:

```ts
async function plugin() {
  const mod = await import("@capgo/native-purchases");
  return mod.NativePurchases;
}
```

Replace with a plain-object wrapper so the plugin proxy is never the resolved Promise value:

```ts
let pluginPromise: Promise<{
  plugin: typeof import("@capgo/native-purchases")["NativePurchases"];
}> | undefined;

function loadNativePurchases() {
  pluginPromise ??= import("@capgo/native-purchases").then((mod) => ({
    plugin: mod.NativePurchases,
  }));
  return pluginPromise;
}
```

No other async helper returns NativePurchases directly.

### 2. src/lib/iap.ts — update all call sites
Every `(await plugin()).someMethod(...)` becomes:

```ts
const { plugin } = await loadNativePurchases();
await plugin.someMethod(...);
```

Call sites verified and converted (all seven):
1. `getPluginVersion` (in `probePlugin()`)
2. `isBillingSupported` (in `billingSupported()`)
3. `getProducts` (in `loadPlans()`)
4. `getPurchases` (in `checkEntitlement()`)
5. `purchaseProduct` (in `purchase()`)
6. `restorePurchases` (in `restore()`)
7. `addListener` ×2 (in `watchTransactions()`)

The plugin proxy is never returned through an async function, `.then()` result, `Promise.resolve()`, or another Promise boundary.

### 3. Keep all existing timeouts
Unchanged: 5 s `getPluginVersion()`, 10 s `isBillingSupported()`, 15 s product loading. Only the loader pattern changes.

### 4. src/routes/plus.tsx — diagnostics label
Change the heading `Diagnostics (testing only) · v3` to `Diagnostics (testing only) · v4` (keeping `· tick {diagTick}`). Diagnostics order stays: IAP_PLUGIN_AVAILABLE, IAP_PLUGIN_VERSION, IAP_BILLING_SUPPORTED, then normal product loading if billing succeeds.

## Explicitly unchanged
Product IDs, prices, free trial, subscription group, App Store Connect, bundle ID, IAP capability, purchase/cancel/pending/error handling, entitlement architecture, Restore Purchases, native iOS project, Capacitor versions, @capgo/native-purchases version, server.url, allowNavigation, Codemagic, signing, build numbers, Android, camera/photo fix, location permissions, Google Maps, unrelated screens, branding. Visible diagnostics remain until approved for removal.

## Verification
1. `bunx tsgo --noEmit` — must pass.
2. Publish the website. No Codemagic build.
3. Report: exact old loader removed, exact replacement, confirmation all seven call sites use the safe loader, confirmation no native/build/Android files changed.

## Expected TestFlight Build 1.0 (5) result
No promise that prices load yet; first expected verification:
- `IAP_PLUGIN_AVAILABLE: {"available":true}`
- `IAP_PLUGIN_VERSION: {"version":"8.7.0"}`
- `IAP_BILLING_SUPPORTED: {"supported":true}`

If those succeed, existing `getProducts()` logic reports whether Apple returns the monthly and yearly subscriptions.
