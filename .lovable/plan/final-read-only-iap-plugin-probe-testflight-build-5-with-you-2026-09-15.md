# Final read-only IAP plugin probe — TestFlight Build 5 (with your two corrections)

## Status
The first version of the probe is already in the code (availability check + 5 s version probe, run before the billing check, diagnostics labelled v3). This plan covers the two corrections you asked for, then the type-check and publish.

## Remaining changes (1 file: `src/lib/iap.ts`)

Update `probePlugin()` so:
1. **Never throws** — the whole function body is wrapped so every outcome is written to diagnostics.
2. **Skipped version line** — when `IAP_PLUGIN_AVAILABLE` is `false`, do not attempt the native call, but still record:
   `IAP_PLUGIN_VERSION: {"skipped":"NativePurchases unavailable"}`
   so the device always shows the same three lines:
   ```
   IAP_PLUGIN_AVAILABLE
   IAP_PLUGIN_VERSION
   IAP_BILLING_SUPPORTED
   ```

`src/routes/plus.tsx` already calls `await probePlugin()` before `billingSupported()` and the header already reads `Diagnostics (testing only) · v3` — no further change there.

## Not changed
`isBillingSupported()` and its 10-second timeout, `getProducts()`, `purchaseProduct()`, Restore Purchases, entitlement architecture, purchase/cancel/pending/error handling, product IDs, prices, free trial, subscription group, App Store Connect, Android, Capacitor versions, `server.url`, `allowNavigation`, Codemagic, signing, build numbers, unrelated screens, branding.

## Verification and publish
1. Run the normal type-check (`bunx tsgo --noEmit`).
2. Publish the website. **No Codemagic build is started.**

## Interpretation
- `IAP_PLUGIN_AVAILABLE: false` = strong evidence the native plugin is unavailable/not registered in Build 5.
- `available: true` + `version: "8.7.0"` = the plugin is present and callable; investigate `isBillingSupported()` specifically.
- `available: true` + version timeout = Capacitor sees the plugin, but the native method call is not completing; investigate native registration/bridge/linking next.
