# Fix Google Play membership purchasing (Android only)

Apple / iOS / StoreKit code, product IDs, signing and build settings stay byte-identical.

## What the audit found (verified in code)

- The Android app has **no Google Play Billing connected at all**. Every purchase function is locked to iOS only (`isNativeIOS()`), so on Android the Plus page treats the phone like a website.
- On Android, tapping **Continue** simply opens the Profile page. No Google Play purchase window can ever appear, nothing is acknowledged, nothing unlocks. This is why nobody can buy.
- The purchase plugin already installed (`@capgo/native-purchases` 8.7.0) supports Google Play Billing, and the Android build already syncs it — so no new package is needed.
- Google Play subscriptions need a **product ID plus a base plan ID** for each plan. These are not in the app anywhere and cannot be read from here. I will not guess them.

## What gets built

1. Separate Android purchase path (new file), used only when the app runs as the Android app:
   - Loads the subscription(s) from Google Play and shows Google's price in the existing price spots.
   - Monthly and Yearly buttons open the real Google Play purchase window with the correct product + base plan.
   - Success: membership unlocks and is remembered; purchase is acknowledged (plugin does this on finish; confirmed in code).
   - Cancel: stays on Plus, no change. Failure/pending: short message, nothing unlocked.
   - Reopening the app and "Restore purchases" re-check Google Play, so returning subscribers regain access and expired ones lose it.
2. Plus page: add an Android branch next to the existing iOS branch. Same design, prices, text, and benefits. The iOS branch and web behavior are untouched.
3. Hide the web card-payment "Founding supporter" link inside the Android app only (Google Play forbids outside payment links for digital goods) — only if you approve; otherwise left as is.

No database change is needed. Publishing the website updates the Android app instantly (it loads the live site); a new Play build is only needed if Google reports the billing permission missing, which I will check in the plugin's Android setup before finishing.

## Blocked on you (required before building)

From **Play Console → your app → Monetize with Play → Products → Subscriptions**, send:
- Each **Product ID** (e.g. one product with two base plans, or two products).
- Each **Base plan ID** and confirm its status shows **Active**.
- Any **Offer ID** (e.g. free trial) and whether it is Active.

Also confirm in **Play Console → Setup → License testing** that your test Gmail is listed (needed for test purchases).

## Testing

I cannot install the Play version from here. After publishing, you run the 8 Android steps you listed with a license-testing account; I'll add Android-only on-screen diagnostics (same style as iOS) so any Google error shows exactly which setting is wrong.

## Technical details

- New `src/lib/iap-android.ts` guarded by `Capacitor.getPlatform() === "android"`; calls `getProducts({productIdentifiers, productType: SUBS})`, `purchaseProduct({productIdentifier, planIdentifier, productType: SUBS})`, `getPurchases()` / `restorePurchases()`; same timeout + safe loader pattern.
- `src/lib/iap.ts` and all iOS branches unchanged.
