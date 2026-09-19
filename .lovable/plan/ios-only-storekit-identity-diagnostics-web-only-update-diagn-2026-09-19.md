# iOS-only StoreKit identity diagnostics (web-only update, diagnostics v5)

## Goal
Prove the runtime StoreKit identity inside TestFlight: which storefront the device sees, which app transaction/environment StoreKit reports, and whether Apple's sandbox returns each product when requested one at a time.

All three plugin methods verified present in the installed `@capgo/native-purchases` 8.7.0:
- `getStorefront(): Promise<{ countryCode: string; storefrontId?: string }>`
- `getAppTransaction(): Promise<{ appTransaction: AppTransaction }>` — `AppTransaction` has `bundleId`, `appVersion`, `environment` ('Sandbox' | 'Production' | 'Xcode' | null), `originalAppVersion` (iOS 16+; on older iOS the call rejects — we record the exact error)
- `getProduct({ productIdentifier }): Promise<{ product: Product }>` — the plugin's own docs warn against concurrent `getProduct` calls, so the two probes run strictly sequentially, never `Promise.all`

## Changes

### 1. `src/lib/iap.ts` — extend `probePlugin()` (read-only, never throws)

After the existing `IAP_PLUGIN_VERSION` check (and only when the plugin was available), run these in order, each wrapped in the existing `withTimeout` helper and its own try/catch, all through the existing safe `loadNativePurchases()` loader and `diag()` helper:

1. **Storefront — 5 s timeout**
   - `plugin.getStorefront()` → `IAP_STOREFRONT: {"countryCode":"US","storefrontId":"..."}` (exact values returned; empty string logged as-is)
   - Failure/timeout: `IAP_STOREFRONT: {"error":"...","message":"..."}`

2. **App transaction — 5 s timeout**
   - `plugin.getAppTransaction()` → log ONLY the four requested fields:
     `IAP_APP_TRANSACTION: {"bundleId":"...","appVersion":"...","environment":"Sandbox","originalAppVersion":"..."}`
   - `jwsRepresentation` is deliberately never logged (long signed payload; not needed).
   - Failure/timeout (e.g. iOS < 16): exact error name + message.

3. **Sequential single-product probes — 10 s timeout each**
   - First monthly: `plugin.getProduct({ productIdentifier: "com.mmlegacyholdings.nextsoberhour.monthly" })`
     - Resolved with a product: `IAP_MONTHLY_SINGLE_PRODUCT: {"found":true,"identifier":"...","priceString":"..."}`
     - Resolved but no usable product (empty/missing identifier): `IAP_MONTHLY_SINGLE_PRODUCT: {"found":false, ...raw resolved value}`
     - Threw: `IAP_MONTHLY_SINGLE_PRODUCT: {"found":false,"error":"...","message":"..."}`
   - Then, only after the monthly probe has fully settled, the identical yearly probe → `IAP_YEARLY_SINGLE_PRODUCT`
   - Strictly sequential `await` calls — no `Promise.all`, matching the plugin's documented race-condition warning.
   - Only the four logged fields above are ever emitted; the full `Product` object is not logged.

Any unexpected throw anywhere is caught and recorded — the function can still never break the Plus screen's startup.

### 2. `src/routes/plus.tsx` — diagnostics label only
Change `Diagnostics (testing only) · v4 · tick {diagTick}` to `· v5` so we can confirm the TestFlight shell picked up the new web code. Nothing else on the screen changes; the effect already calls `probePlugin()` before `billingSupported()`, so device order becomes:

```
IAP_PLUGIN_AVAILABLE
IAP_PLUGIN_VERSION
IAP_STOREFRONT
IAP_APP_TRANSACTION
IAP_MONTHLY_SINGLE_PRODUCT
IAP_YEARLY_SINGLE_PRODUCT
IAP_BILLING_SUPPORTED
IAP_PRODUCT_REQUEST / IAP_PRODUCTS_RETURNED (existing flow, unchanged)
```

## Not changed
Purchase flow, `getProducts`, `purchaseProduct`, Restore Purchases, entitlement architecture, product IDs, prices, free trial, subscription group, App Store Connect, Android, Capacitor versions, plugin version, the safe loader, all existing diagnostics and timeouts (5 s version, 10 s billing, 15 s products), `server.url`, `allowNavigation`, Codemagic, signing, build numbers, unrelated screens, branding. Visible diagnostics stay until you approve removal.

## Verification and publish
1. `bunx tsgo --noEmit` must pass.
2. Publish the website. **No Codemagic build is started.**
3. Report the exact changed code before/with publishing.

## On device (Build 1.0 (5))
Fully quit, reopen, open Sober Hour Plus, and send the diagnostics block. Key readings:
- `IAP_APP_TRANSACTION.environment` = `"Sandbox"` confirms TestFlight identity; `bundleId` confirms the binary's identity.
- `IAP_MONTHLY/YEARLY_SINGLE_PRODUCT.found: true` while `getProducts` still returns 0 would point at the batch request path; both `found: false` with Apple Support's confirmation of catalog availability points to build signing/entitlement identity — exactly what `getAppTransaction` will show.
