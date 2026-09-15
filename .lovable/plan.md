# Add two read-only plugin probes to the IAP diagnostics (TestFlight Build 5 debugging)

## Goal
Determine whether the `@capgo/native-purchases` plugin is actually registered and callable inside the installed TestFlight iOS binary, using two new read-only checks that run **before** the existing billing check.

## What changes (2 files only)

### 1. `src/lib/iap.ts` — add a probe function
Add one exported async function, `probePlugin()`, placed with the other diagnostics helpers:

1. **CHECK 1 — availability.** Statically import `Capacitor` from `@capacitor/core` (already in the bundle; no new dependency). Record:
   - `IAP_PLUGIN_AVAILABLE: {"available":true|false}` using `Capacitor.isPluginAvailable("NativePurchases")`.

2. **CHECK 2 — version.** Only when available is `true`: dynamically import the plugin and call `NativePurchases.getPluginVersion()` wrapped in the existing `withTimeout` helper at **5000 ms**:
   - Success: `IAP_PLUGIN_VERSION: {"version":"8.7.0"}` (whatever the device returns).
   - Timeout/failure: `IAP_PLUGIN_VERSION: {"error":"Error","message":"getPluginVersion timed out after 5000ms"}` (exact error name and message).
   - When available is `false`, skip the version call and proceed (the matrix's "available false" interpretation needs no version line).

All entries go through the existing `diag()` helper, so they appear in the live diagnostics box and console. Purely read-only: no store, no account, no network.

### 2. `src/routes/plus.tsx` — run the probes first
In the native-iOS loading effect, call `await probePlugin()` **before** `billingSupported()`, so the diagnostics order on device is:

```
IAP_PLUGIN_AVAILABLE
IAP_PLUGIN_VERSION
IAP_BILLING_SUPPORTED
```

Update the diagnostics header label to `v3` so you can confirm the TestFlight shell is serving the new code.

## Not changed
`isBillingSupported()` behavior and its 10 s timeout, `getProducts()`, `purchaseProduct()`, Restore Purchases, purchase/entitlement architecture, product IDs, prices, free trial, subscription group, App Store Connect, Android, Capacitor versions, `server.url`, `allowNavigation`, Codemagic, signing, build numbers, unrelated screens, branding.

## After publishing
- Publish the website. **No Codemagic build is started.**
- You then: fully quit Next Sober Hour, reopen Build 1.0 (5), open Sober Hour Plus, do not tap Continue, and send back the three diagnostic lines.

## Interpretation (for reference)
- `IAP_PLUGIN_AVAILABLE: false` → the native plugin is not registered in Build 5 — the fix is in the native build/plugin linking.
- `available: true` and `version: "8.7.0"` → plugin is present and callable; investigate why `isBillingSupported()` alone fails.
- `available: true` but version times out → JS half visible, native bridge not completing.
