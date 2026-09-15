# Apple IAP diagnostics fix — make the failure visible

Only two files change: `src/routes/plus.tsx` and `src/lib/iap.ts`. No architecture change, no plugin change, no price/ID/trial/entitlement change, no Android change, no Codemagic.

## 1. Continue is never a dead tap again

Old behaviour (`src/routes/plus.tsx`):

```
const canBuy = isNative && !!selectedStore;
onClick={() => { if (!busy && canBuy) void onContinue(); }}
```

New behaviour: on native iOS, Continue calls `onContinue()` whenever a purchase is not already in progress. The missing-product case is handled inside the handler:

- product not loaded at all → stay on Plus, no navigation, no entitlement, show
  "Apple purchase options are still loading. Please try again." and return.
- loading previously failed → "Apple purchase options are temporarily unavailable. Please try again."
- only the selected plan is missing → "This Apple subscription option is not available right now. Please try again."

A purchase is never started without a StoreKit product. The plan cards stay selectable so the tester can try either plan.

## 2. Diagnostics (temporary, safe)

Both a `console.log` line and a small monospace diagnostics block at the bottom of the Plus screen on native iOS only, so a TestFlight tester can read it without a Mac attached. Markers: `PLUS_CONTINUE_TAPPED`, `NATIVE_IOS_STATUS`, `IAP_BILLING_SUPPORTED`, `IAP_PRODUCT_REQUEST`, `IAP_PRODUCTS_RETURNED`, `IAP_SELECTED_PRODUCT_FOUND`, `IAP_PURCHASE_START`, `IAP_RESULT_SUCCESS`, `IAP_RESULT_CANCELLED`, `IAP_RESULT_PENDING`, `IAP_RESULT_ERROR`.

Logged: requested product IDs, count returned, returned identifiers, monthly found yes/no, yearly found yes/no, error name/message. Never receipts, tokens, credentials, account, payment or personal data.

## 3. Stop swallowing load failures

- `billingSupported()` currently returns `false` on any throw — the thrown error is discarded. It will still return `false` to callers, but the error name/message goes to diagnostics first.
- `loadPlans()` currently throws with no detail and the screen collapses every cause into one sentence. It will record the requested IDs, the returned identifiers, and any error into diagnostics; the customer-facing text stays plain.

## 4. Plugin path verified (no change)

`@capgo/native-purchases` 8.7.0, used exactly as documented and unchanged:

- `isBillingSupported()` — `src/lib/iap.ts`, `billingSupported()`
- `getProducts({ productIdentifiers: [monthly, yearly] })` — `src/lib/iap.ts`, `loadPlans()`
- `purchaseProduct({ productIdentifier: selectedId })` — `src/lib/iap.ts`, `purchase()`

Checked the plugin's own type definitions: `productType` is documented as Android-only and ignored on iOS, so the current call is correct for iOS subscriptions. Product IDs remain exactly `com.mmlegacyholdings.nextsoberhour.monthly` and `com.mmlegacyholdings.nextsoberhour.yearly`, matched back by identifier.

## 5. Outcomes preserved

Success (verified Apple entitlement only), cancelled (immediate return, stay on Plus, no entitlement), pending ("Waiting for approval from Apple."), error (plain message, stay on Plus), Restore Purchases — all unchanged apart from adding a diagnostic marker.

## 6. Publish and verify

Publish to https://www.nextsoberhourapp.com and confirm the live `/plus` bundle contains the new Continue behaviour, the diagnostics markers, the StoreKit purchase flow, Restore Purchases, and the cancellation fix. No Codemagic build.

## Expected outcome

Because the prices already show `—`, the tester's next tap should print `IAP_PRODUCTS_RETURNED 0` — which will point at App Store Connect (agreements, banking, tax, subscription state, IAP capability on the App ID) rather than the app. Those items still need manual App Store Connect verification; I cannot read them from here.
