# Android Google Play subscription: diagnosis and proposed fix

No code has been changed yet.

## Diagnosis (checked in the code)

1. **What Continue calls on Android:** it doesn't call any purchase code. The Plus page asks `isNativeIOS()`. On Android that answer is "no", so the page shows the website version of Continue, which is a plain link to `/profile` (`LinkButton to="/profile"` in `src/routes/plus.tsx`).
2. **Why it goes to You/Profile:** that link is the only thing Continue does outside the iPhone app. The purchase handler `onContinue()` also stops right away on Android (`if (!isNative) return`).
3. **Billing add-on:** `@capgo/native-purchases` 8.7.0, which uses Google Play Billing Library 8.3.0 on Android. Only the iPhone app uses it now. `src/lib/iap.ts` is iOS-only, and every call goes through Apple.
4. **Google Play product ID(s):** none are in the code. The only IDs are Apple's (`com.mmlegacyholdings.nextsoberhour.monthly` / `.yearly`). I can't tell if Play Console uses the same IDs.
5. **Base plan IDs:** none are in the code.
6. **Offer token:** none is chosen anywhere. No Android purchase call exists.
7. **Where you grant Plus now:** only on the phone, from what Apple reports. There's no server check of purchases.

## I need these from you before I can build it

From Play Console → Monetize with Play → Products → Subscriptions:
- Subscription **Product ID**. Tell me if it's one subscription with two base plans, or two separate subscriptions.
- **Base plan ID** for monthly ($7.99) and for yearly ($49), and whether each one shows Active.
- **Offer ID** for the 7-day free trial on yearly, if you set one up.

I won't make up any IDs.

## Proposed changes (after you approve and send the IDs)

**`src/lib/native.ts`**: add `isNativeAndroid()`. Nothing that already exists changes.

**`src/lib/iap.ts`**: add Android-only functions next to the Apple ones. Apple code stays byte-identical.
- `ANDROID_PRODUCT_ID`, `ANDROID_MONTHLY_PLAN`, `ANDROID_YEARLY_PLAN` (and the offer ID if you use one), set to your exact values.
- `loadAndroidPlans()`: asks Google Play for the subscription with `getProducts({ productType: SUBS })` and matches each plan by its base plan ID, so Google's price appears in the existing price spots.
- `purchaseAndroid(plan)`: `purchaseProduct({ productIdentifier, planIdentifier, productType: SUBS, isConsumable: false, autoAcknowledgePurchases: false })`. The add-on picks the offer token that matches the base plan, or the offer ID if one is given. Results map to success, cancelled, pending, or error, the same set iOS uses.
- `checkAndroidEntitlement()` / `restoreAndroid()`: `getPurchases({ productType: SUBS })`. Plus stays on only while Google reports a purchased, active subscription. It turns off when the subscription ends.
- Pending purchases don't unlock anything until Google finishes them.
- A few Android-only test messages for troubleshooting, the same kind iOS has.

**Server-side check before Plus unlocks** (new `src/lib/play-billing.functions.ts` + `.server.ts`):
- Sends the purchase token to Google's Play Developer API (`purchases.subscriptionsv2.get`) to confirm it's real and active. After that it acknowledges the purchase (`...:acknowledge`), and only then switches Free to Plus.
- This needs a **Google Cloud service account** linked to Play Console with "View financial data / Manage orders" access. You'd save its key as a secret. Setting this up is a Play Console task on your side, and I'll walk you through it.
- If you'd rather skip the server check, Plus can unlock on Google's on-device purchase status, with the add-on acknowledging the purchase. That's weaker protection. You decide.

**`src/routes/plus.tsx`**: logic only, with no design or wording changes.
- Platform state becomes ios / android / web. Android gets the same Continue and Restore purchases buttons iOS already has, so it no longer shows the `/profile` link. That link now appears only on the website.
- Continue calls the Android purchase. Cancel keeps the user on Plus with no message. Pending shows a waiting notice. Errors show the error text.

## Not changed

iOS/StoreKit code, Apple IDs, signing, the Plus design, wording, the $7.99 and $49 prices, Google Maps, other screens, Founding Supporter, and no Stripe or web checkout. No Android build will be started or published.

## Note

The Android app loads the live website. So these changes reach phones once the site is published, as long as the installed app includes the billing add-on (version code 3 build).
