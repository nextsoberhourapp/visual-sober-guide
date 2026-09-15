- Have Lovable apply this exact plan and publish it to:
- [https://www.nextsoberhourapp.com](https://www.nextsoberhourapp.com)
- Apple IAP Diagnostics Fix — Plus Screen

## Confirmed cause of the silent tap

In `src/routes/plus.tsx`:

- `canBuy = isNative && !!selectedStore` (line 139)
- The Continue button only calls `onContinue()` when `!busy && canBuy` (line 285)

When Apple has not returned the selected StoreKit product, `selectedStore` is undefined, `canBuy` is false, and the tap is swallowed before `onContinue()` ever runs — no purchase, no message, no visible response. Both plan cards also render `—` (line 243) and are disabled (line 250) because `store` is empty. **Why Apple's product data is missing is not yet confirmed** — that is what the diagnostics are for.

## Scope

Change only `src/routes/plus.tsx` and `src/lib/iap.ts`. No purchase-architecture changes. No other file is touched. No Codemagic build.

## Changes

### 1. Remove the silent dead tap (`src/routes/plus.tsx`)

- Continue's onClick calls `onContinue()` whenever `!busy` — the `canBuy`/`selectedStore` gate is removed from the tap.
- Inside `onContinue()`, before any purchase:
  - Product data still loading (no store result yet, no storeError): show "Apple purchase options are still loading. Please try again." and return.
  - Product loading previously failed (`storeError` set): show "Apple purchase options are temporarily unavailable. Please try again." and return.
  - Only the selected plan missing: show "This Apple subscription option is not available right now. Please try again." and return.
- All three branches: stay on Sober Hour Plus, no navigation, no entitlement, no StoreKit call.

### 2. Temporary safe diagnostics (native iOS only)

- `src/lib/iap.ts` gains a tiny internal `diag(marker, details)` helper — console log + append to an in-memory list. Logs only: requested product IDs, returned count, returned identifiers, monthly/yearly found yes/no, safe error name/message. Never receipts, tokens, credentials, account, payment, or personal data.
- Markers emitted:
  - `NATIVE_IOS_STATUS` — when native iOS is confirmed (plus.tsx)
  - `IAP_BILLING_SUPPORTED` — result of `isBillingSupported()` (iap.ts)
  - `IAP_PRODUCT_REQUEST` — the two exact IDs requested (iap.ts)
  - `IAP_PRODUCTS_RETURNED` — count + returned identifiers + monthly/yearly found (iap.ts)
  - `PLUS_CONTINUE_TAPPED` — every Continue tap (plus.tsx)
  - `IAP_SELECTED_PRODUCT_FOUND` — yes/no at purchase time (plus.tsx)
  - `IAP_PURCHASE_START`, `IAP_RESULT_SUCCESS`, `IAP_RESULT_CANCELLED`, `IAP_RESULT_PENDING`, `IAP_RESULT_ERROR` (iap.ts / plus.tsx)
- `src/routes/plus.tsx` shows a small, muted diagnostic text block at the bottom of the Plus screen, native iOS only, listing the marker lines so a TestFlight run can be read on-device.
- **TESTING-ONLY REQUIREMENT**: this visible on-screen diagnostics block is temporary and only for our TestFlight/device troubleshooting. The app must NOT be submitted to Apple App Review with the diagnostic block visible to normal users. After we identify and fix the StoreKit product-loading problem and verify that (a) Monthly Apple product loads, (b) Yearly Apple product loads, (c) localized Apple prices display, (d) Continue opens Apple's purchase sheet, (e) Cancel remains on Plus, (f) successful purchase works, and (g) Restore Purchases works, the visible diagnostics block will be removed before the App Store review submission. Only safe internal console diagnostics may remain if still needed. The diagnostics block will not be removed until you approve it after the device test.

### 3. Stop swallowing product-load failures (`src/lib/iap.ts`)

- `billingSupported()`: still returns `false` on error, but records the safe error name/message via `IAP_BILLING_SUPPORTED` first.
- `loadPlans()`: on throw or zero matching products, records requested IDs, returned identifiers, returned count, and safe error info via `IAP_PRODUCT_REQUEST` / `IAP_PRODUCTS_RETURNED`. Customer-facing text stays the existing simple messages.

### 4. Verify the Capgo path (no change)

`@capgo/native-purchases` 8.7.0 stays as installed. Already confirmed in source:

- `isBillingSupported()` — iap.ts line 54
- `getProducts({ productIdentifiers: [...APPROVED_IDS] })` requesting exactly `com.mmlegacyholdings.nextsoberhour.monthly` and `com.mmlegacyholdings.nextsoberhour.yearly` — iap.ts lines 64–66
- `purchaseProduct({ productIdentifier: productId })` with the selected ID — iap.ts lines 139–141

### 5. Purchase outcomes preserved exactly

- Success: existing Apple entitlement verification unlocks Plus — unchanged.
- Cancelled: immediate return, stays on Plus, no entitlement — unchanged.
- Pending: stays on Plus, "Waiting for approval from Apple." — unchanged.
- Error: stays on Plus, plain message — unchanged.
- Restore Purchases: unchanged, never auto-triggered.

### 6. Publish and verify live

- Publish the current app to `https://www.nextsoberhourapp.com`.
- Fetch the live `/plus` page and its served JS bundle; confirm the updated Continue behavior, the diagnostic markers, the StoreKit flow, Restore Purchases, and the cancellation fix are all present in the live bundle.
- No Codemagic build is started.

## Explicitly unchanged

Apple product IDs, prices, free-trial configuration, subscription group, plugin version, entitlement architecture, paywall design, Safari-launch fix, server.url, allowNavigation, location permissions, Google Maps, bundle ID `com.mmlegacyholdings.nextsoberhour`, Android (all of it), web behavior off native iOS, Codemagic configuration, signing, build-number logic, archive/export, App Store Connect publishing, branding, unrelated screens and navigation.

## After publishing

Report the 11 required points (files changed, old/new Continue behavior, product IDs, getProducts/purchaseProduct call sites, previously swallowed errors, diagnostics added, outcome preservation, Android untouched, IDs/prices/trial/entitlement/plugin unchanged). Then wait for a real TestFlight/device run — StoreKit zero-product claims only after the device diagnostics prove them.