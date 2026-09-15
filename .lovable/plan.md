# Apple IAP audit — Continue does nothing on iOS

Audit only so far. No code changed.

## What the code actually does when Continue is tapped

`src/routes/plus.tsx` — the native iOS Continue is a real `<button>` (via `ActionButton`), not a link, not covered, and its handler is:

```
onClick={() => { if (!busy && canBuy) void onContinue(); }}
const canBuy = isNative && !!selectedStore;   // selectedStore = store[selectedPlan.productId]
```

**This is the failure point.** When Apple has not returned the selected product, `canBuy` is `false`, so the tap calls nothing at all: no purchase, no loading state, no message. That is exactly the reported "nothing happens". The same condition also greys out the plan cards (`disabled={isNative && !sp}`) and shows the price as `—`.

So the handler (`onContinue` → `purchase(productId)` in `src/lib/iap.ts`) is almost certainly never reached, because the product list from Apple came back empty.

## Required report (answers)

1. **Did the tap reach the handler?** No — blocked by the `canBuy` guard.
2. **Handler name:** `onContinue()` in `src/routes/plus.tsx`, which calls `purchase()` in `src/lib/iap.ts`.
3. **Native iOS detected?** Detection is `Capacitor.isNativePlatform() && getPlatform() === 'ios'` (`src/lib/native.ts`), resolved in a `useEffect`. Since Restore Purchases is visible on device, native iOS was detected correctly.
4. **Selected product ID:** `com.mmlegacyholdings.nextsoberhour.yearly` by default (Yearly is pre-selected), or `...monthly` if switched.
5–6. **Did Apple return the products / localized prices?** Cannot be answered from here — no device log exists. Evidence points to no. Needs a device run with logging.
7. **Plugin available?** `@capgo/native-purchases` 8.7.0 is in `package.json` and `npx cap sync ios` runs in the iOS build, so the native side is bundled. Availability at runtime is unlogged.
8. **Purchase function called?** No.
9. **Return/throw?** Not applicable — never invoked.
10. **Errors swallowed?** Yes, in three places: `billingSupported()` returns `false` on any thrown error, `loadPlans()` errors collapse into one generic sentence, and the Continue guard fails silently with no message at all.
11. **Failure type:** TYPE 2 (product retrieval) surfaced as a TYPE 1 silent UI dead end. The root cause behind empty products is most commonly TYPE 5 (App Store Connect configuration) — unconfirmed until the diagnostics run.
12. **Smallest fix:** see below.
13. **Files that would change:** `src/routes/plus.tsx` and `src/lib/iap.ts` only.
14. **Needs manual App Store Connect verification** (cannot be inspected from here): Paid Apps Agreement Active; banking complete; tax complete; both subscriptions have reference name, product ID, localization, price, availability and are in "Ready to Submit"; the App ID is explicit (not wildcard) with In-App Purchase capability enabled; the distribution provisioning profile matches that App ID; both subscriptions attached to the next submission. Bundle ID and the two product IDs in code match exactly what you specified.
15. **New iOS build required?** No new native build is needed for the fix itself — the app loads the published website, so publishing is enough. A TestFlight build is only needed if the native plugin turns out to be missing.

## Proposed change (pending your approval)

Diagnostics-first, behaviour-preserving:

1. **Never let Continue be a dead tap.** Continue always runs `onContinue()`. If the product is not loaded it shows: "Apple purchase options are still loading. Please try again." Selection, prices, entitlement logic and Restore stay exactly as they are.
2. **Stop swallowing load failures.** `billingSupported()` and `loadPlans()` report the real reason on screen (short, safe text) instead of a generic sentence; a missing single product names which plan failed.
3. **Temporary on-screen/console diagnostics** behind the Plus screen only: `PLUS_CONTINUE_TAPPED`, native status, selected product ID, `IAP_PLUGIN_AVAILABLE`, `IAP_PRODUCT_FOUND`, `IAP_PURCHASE_START`, and the result marker (success / cancelled / pending / error). No receipts, credentials or personal data.

Nothing else changes: prices, product IDs, trial, subscription group, paywall design, entitlement logic, Restore, the cancellation fix, Safari fix, `server.url`, `allowNavigation`, location permissions, Android, Google Maps, bundle ID, Codemagic signing and build-number logic all stay untouched. No Codemagic build.

After publishing, a single TestFlight tap on Continue will tell us definitively whether it is TYPE 2/5 (Apple returns no products → App Store Connect work) or TYPE 3/4 (plugin or payment request).
