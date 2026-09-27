# Android: connect Plus to Google Play Billing (with a server check through Google)

Android only. The Apple/StoreKit code, Apple IDs, website behavior, design, wording, Google Maps and other screens stay the same. Plus is never sold through Stripe or a web checkout on Android.

Note: your message stopped at "7. EXISTING AND". If section 7 has more requirements, send them and I'll add them here.

## IDs used (exactly as you gave them)
- Product: `next_sober_hour_plus`
- Monthly base plan: `monthly`
- Yearly base plan: `yearly`
- Yearly trial offer: `yearly-free-trial`

No offer tokens are written into the app. Each token is read from what Google Play returns.

## What the user will see on Android
- The Plus page shows Google's own price in the current price spots (US $7.99 / $48.99, UK £6.99 / £44.49). The Android page gets the same Continue and Restore purchases buttons iPhone already has, instead of the link to the You page.
- **Monthly → Continue:** opens Google Play's purchase screen for the monthly plan.
- **Yearly → Continue:** if Google returns the free-trial offer for this user, it's used (7 days free, then yearly). If Google doesn't return it because the user isn't eligible, the normal yearly plan is used, and the terms line drops the trial wording.
- **Cancelled:** stays on Plus with no error and no unlock.
- **Pending:** shows a waiting message. Nothing unlocks until Google finishes the purchase.
- **Error:** shows a message. Nothing unlocks.
- **Success:** the purchase goes to the server check. Plus unlocks only after Google confirms it there.
- **Restore purchases / reopening the app:** asks Google Play for the user's subscriptions, checks each one on the server, and turns Plus on only if one is active. When it lapses, Plus turns off.

## Server check (the option you chose)
The server sends the purchase token to Google's official Play Developer API and confirms:
- the app package is `com.mmlegacyholdings.nextsoberhour`
- the product is `next_sober_hour_plus`
- the subscription is active, or in a grace period or free trial
- the expiry is in the future

If the purchase hasn't been acknowledged yet, the server acknowledges it. Only after all of that does the app switch Plus on.

**What you need to set up (I'll guide you step by step):**
1. In Google Cloud, create a service account and download its JSON key.
2. Turn on the **Google Play Android Developer API** in that project.
3. In Play Console → **Users and permissions**, invite the service account's email with "View financial data" and "Manage orders and subscriptions".
4. Save the JSON key through the secure secret form I'll open (`GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`).

Until that key is saved, Android purchases can still open and complete, but Plus won't unlock. You'll see a clear "couldn't verify" message. Device-only unlocking won't be used.

## Testing
I can check the code and the server check here. I can't install the Play app or make purchases. You'll test with a Play **license tester** account on the Internal testing build (version code 3), using the 8 steps from your earlier checklist. Android-only diagnostics (like the iPhone ones) will show each step for troubleshooting.

## Not changed
iOS code, StoreKit, Apple product IDs, signing, codemagic.yaml, the Plus page design, wording, benefits, Founding Supporter, Google Maps, and every other screen. No build is started or published by me.

## Technical details
- `src/lib/native.ts`: add `isNativeAndroid()`.
- New `src/lib/iap-android.ts` (so `iap.ts` stays byte-identical). It reuses the same safe cached `{ plugin }` loader pattern.
  - `loadAndroidPlans()`: `getProducts({ productIdentifiers:[next_sober_hour_plus], productType: SUBS })` returns entries per base plan/offer. Match them by `planIdentifier` and offer ID, and record `priceString` plus whether the trial offer is present.
  - `purchaseAndroid(plan)`: `purchaseProduct({ productIdentifier, planIdentifier: 'monthly'|'yearly', offerIdentifier: 'yearly-free-trial'` only when Google returned it, `productType: SUBS, isConsumable:false, autoAcknowledgePurchases:false })`. The plugin resolves the offer token from Google's details. Map the result to success/cancelled/pending/error. Pending means `purchaseState !== PURCHASED`.
  - `restoreAndroid()` / `checkAndroidEntitlement()`: `getPurchases({ productType: SUBS })`, then verify on the server.
  - Timeouts and diagnostics mirror the iOS ones. Cache Plus only after the server confirms it.
- New `src/lib/play-billing.functions.ts` + `play-billing.server.ts`: `verifyPlaySubscription({ purchaseToken })`, validated with zod. The server signs a JWT (RS256 via WebCrypto, Worker-safe) with the service account, gets an OAuth token, and calls `GET androidpublisher/v3/applications/{pkg}/purchases/subscriptionsv2/tokens/{token}`. It checks `lineItems[].productId`, `subscriptionState` ∈ {ACTIVE, IN_GRACE_PERIOD}, and `expiryTime`. If `acknowledgementState` is pending, it calls `purchases.subscriptions/{productId}/tokens/{token}:acknowledge`. It returns `{ active, expiry }` only, never the raw Google response.
- `src/routes/plus.tsx`: platform becomes ios/android/web. Android branches call the Android functions, and the iOS branches are untouched. The web branch keeps the `/profile` link. No design or text changes. The yearly terms use the same trial/no-trial logic as iOS.
