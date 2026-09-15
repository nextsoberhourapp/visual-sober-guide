# Fix the Capacitor dynamic-import plugin hang (web-only, Build 5)

## Audit result — the unsafe pattern IS present

`src/lib/iap.ts` line 105:

```ts
async function plugin() {
  const mod = await import("@capgo/native-purchases");
  return mod.NativePurchases;   // plugin proxy resolved through a Promise
}
```

Against the five checks:

1. Returns `NativePurchases` directly from an async function — YES (line 107).
2. Returns it from `.then(...)` — no.
3. Stores `Promise<NativePurchases>` — no (not cached, but every call recreates the same hazard).
4. Passes the proxy through `Promise.resolve` — only via the async return above.
5. Otherwise resolves a Promise directly with the proxy — YES, same line.

Every call site then does `(await plugin()).method(...)`, so all seven native calls cross the unsafe boundary: `getPluginVersion`, `isBillingSupported`, `getProducts`, `getPurchases`, `purchaseProduct`, `restorePurchases`, `addListener`.

## The fix (1 file: `src/lib/iap.ts`)

Keep the dynamic import, but never let the proxy be the resolved value:

```ts
let pluginPromise: Promise<{ plugin: NativePurchasesPlugin }> | undefined;

function loadNativePurchases() {
  pluginPromise ??= import("@capgo/native-purchases").then((mod) => ({
    plugin: mod.NativePurchases,
  }));
  return pluginPromise;
}
```

Replace the old `plugin()` helper entirely and update all seven call sites to:

```ts
const { plugin } = await loadNativePurchases();
await plugin.isBillingSupported();
```

No other async helper returns the proxy. Timeout wrappers stay exactly as they are (5 s version probe, 10 s billing, 15 s products) — only what's inside them changes.

## Diagnostics

Unchanged in content and order — `IAP_PLUGIN_AVAILABLE`, `IAP_PLUGIN_VERSION`, `IAP_BILLING_SUPPORTED`, then the normal product load if billing succeeds. Heading in `src/routes/plus.tsx` changes from `v3` to `Diagnostics (testing only) · v4` so you can confirm Build 5 picked up the new web code.

## Not changed

Purchase, cancel, pending, error and entitlement handling, Restore Purchases, product IDs, prices, free trial, subscription group, App Store Connect, bundle ID, IAP capability, native iOS project, Codemagic, Capacitor and plugin versions, signing, build numbers, Android, camera fix, location, Google Maps, unrelated screens, branding.

## Steps

1. Rewrite the loader and the seven call sites in `src/lib/iap.ts`.
2. Bump the diagnostics heading to v4 in `src/routes/plus.tsx`.
3. Run the type-check.
4. Publish the website. No Codemagic build.
5. Report: old pattern, exact replacement, each verified call site, and confirmation no native/build/Android file changed.

## Expected on Build 5 after the publish

```text
IAP_PLUGIN_AVAILABLE: {"available":true}
IAP_PLUGIN_VERSION:   {"version":"8.7.0"}
IAP_BILLING_SUPPORTED:{"supported":true}
```

Then the monthly and yearly prices should load instead of showing `—`.
