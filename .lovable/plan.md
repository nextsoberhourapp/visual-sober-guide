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
The server sends the purchase token to Google's official Play Developer API (`GET /androidpublisher/v3/applications/com.mmlegacyholdings.nextsoberhour/purchases/subscriptionsv2/tokens/{purchaseToken}`) and confirms:
- a line item has productId `next_sober_hour_plus`
- that line item's `offerDetails.basePlanId` is `monthly` or `yearly` (its `offerId` may be `yearly-free-trial`)
- its `expiryTime` supports access under the rules below

**When Plus is on (by Google's subscription state):**

| Google state | Plus |
|---|---|
| ACTIVE | On if expiryTime is in the future |
| IN_GRACE_PERIOD | On while Google reports grace period and expiry/entitlement is still valid |
| CANCELED | Stays on until the line item's expiryTime, then off |
| PENDING | Off |
| ON_HOLD | Off |
| PAUSED | Off |
| EXPIRED | Off |
| PENDING_PURCHASE_CANCELED | Off, unless a linked valid token verifies separately |
| Anything else / unknown | Off |

The 7-day free trial has no separate rule. Google reports a trial as ACTIVE while it's valid.

**Acknowledgement:** the server acknowledges a purchase through the Play Developer API only when all of these are true:
- it is still awaiting acknowledgement
- the verified line item is `next_sober_hour_plus`
- the base plan is `monthly` or `yearly`
- the state is ACTIVE, IN_GRACE_PERIOD or CANCELED
- expiryTime is still in the future

It never acknowledges PENDING, PENDING_PURCHASE_CANCELED, or an entitlement that has expired. The app switches Plus on only after this check passes.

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
  - Product shape, checked against the installed `@capgo/native-purchases` 8.7.0 definitions: for Android subscriptions, `Product.identifier` is the **base plan ID** (`monthly` / `yearly`), `Product.planIdentifier` is the **subscription product ID** (`next_sober_hour_plus`), and each entry has its own `offerToken` and `offerId` (null for the base offer).
  - `loadAndroidPlans()`: `getProducts({ productIdentifiers:['next_sober_hour_plus'], productType: SUBS })`. Matching:
    - Monthly: `identifier === 'monthly'`, preferring the base entry (`offerId` null).
    - Yearly trial: `identifier === 'yearly' && offerId === 'yearly-free-trial'`.
    - Yearly standard (fallback when Google doesn't return the trial because the user isn't eligible): `identifier === 'yearly'` with `offerId` null.
    - It never compares `planIdentifier` to `monthly`/`yearly`. It records `priceString` for each plan (the base entry's recurring price) and whether the trial entry is present.
  - `purchaseAndroid(plan)`: `purchaseProduct({ productIdentifier:'next_sober_hour_plus', planIdentifier:'monthly'|'yearly', offerToken: <the selected entry's offerToken from Google>, productType: SUBS, isConsumable:false, autoAcknowledgePurchases:false })`. Yearly uses the trial entry's token when it's present, and the standard yearly entry's token otherwise. Monthly uses its returned entry's token. No token is ever hard-coded, and if Google returns no entry or no token, the app shows an error instead of calling purchase. Results map to success/cancelled/pending/error, and `purchaseState !== PURCHASED` counts as pending.
  - `restoreAndroid()` / `checkAndroidEntitlement()`: `getPurchases({ productType: SUBS })`, and each token is sent to the server check. Plus is on only if the server says so.
  - Timeouts and diagnostics mirror the iOS ones. Plus is saved on the phone only after the server confirms it, and a server "off" clears it.
- New `src/lib/play-billing.functions.ts` + `play-billing.server.ts`: `verifyPlaySubscription({ purchaseToken })`, validated with zod. The server reads the `GOOGLE_PLAY_SERVICE_ACCOUNT_JSON` secret inside the handler, signs a JWT (RS256 via WebCrypto, Worker-safe), exchanges it for an OAuth token (scope `androidpublisher`), and calls subscriptionsv2 `tokens/{token}`. It applies the state table above to the line item for `next_sober_hour_plus` with basePlanId `monthly`/`yearly`, using that line item's `expiryTime`. If `acknowledgementState` is `ACKNOWLEDGEMENT_STATE_PENDING`, the state is ACTIVE, IN_GRACE_PERIOD or CANCELED, the line item is `next_sober_hour_plus` with basePlanId `monthly`/`yearly`, and `expiryTime` is in the future, it calls `POST .../purchases/subscriptions/next_sober_hour_plus/tokens/{token}:acknowledge`. It returns only `{ active, expiry, basePlan }`, never the raw Google response. The JSON key is saved through the secure secret form, never pasted into chat.
- `src/routes/plus.tsx`: platform becomes ios/android/web. Android branches call the Android functions, and the iOS branches are untouched. The web branch keeps the `/profile` link. No design or text changes. The yearly terms use the same trial/no-trial logic as iOS.
