# Runtime probe: is the NativePurchases plugin inside TestFlight Build 5?

## What we're testing
One safe, read-only web-only diagnostic update decides between two paths:
- If `getPluginVersion()` times out → the plugin is missing from Build 5's binary → fix native build/plugin linking, new binary.
- If it returns "8.7.0" → the plugin is present → investigate why `isBillingSupported()` alone fails (no rebuild yet).

## Changes (two files only — `src/lib/iap.ts`, `src/routes/plus.tsx`)

### src/lib/iap.ts
1. Import `Capacitor` from `@capacitor/core` (already part of the app bundle; safe static import).
2. Add a small exported probe function, `runPluginProbe()`:
   - Records `IAP_PLUGIN_AVAILABLE` with the result of `Capacitor.isPluginAvailable("NativePurchases")` into the existing diagnostics log.
   - Calls `getPluginVersion()` through the existing dynamic plugin loader, wrapped in a **5-second** `withTimeout`.
     - Success: records `IAP_PLUGIN_VERSION` with `{"version":"8.7.0"}`.
     - Failure/timeout: records `IAP_PLUGIN_VERSION` with the exact error name and message (e.g. `getPluginVersion timed out after 5000ms`).
   - Never throws — every outcome lands in the diagnostics array.

### src/routes/plus.tsx
3. In the native-iOS init effect, call `runPluginProbe()` **before** `checkEntitlement()` and `billingSupported()`.

## Not changed
- `isBillingSupported()` behavior/timeouts, `getProducts()`, `purchaseProduct()`, Restore Purchases, purchase/cancel/pending/error handling, entitlement logic, diagnostics box visibility/reactivity ("v2" label stays).
- Product IDs, prices, trial, subscription group, App Store Connect settings, Android, Capacitor versions, `server.url`, `allowNavigation`, Codemagic, signing, build numbers, all other screens.
- No Codemagic build is started.

## Verification
- Type-check passes (`bunx tsgo --noEmit`).
- Publish the site (Build 5 loads the published web bundle), then report exactly what changed.
- On the iPhone: quit and reopen Build 1.0 (5) → Sober Hour Plus → do NOT tap Continue → send the three diagnostics lines (`IAP_PLUGIN_AVAILABLE`, `IAP_PLUGIN_VERSION`, `IAP_BILLING_SUPPORTED`).

## Interpretation key
- `IAP_PLUGIN_VERSION` times out → plugin not linked into Build 5 → native build fix next.
- `IAP_PLUGIN_VERSION` = 8.7.0 → plugin is in the binary → investigate `isBillingSupported()` only.
