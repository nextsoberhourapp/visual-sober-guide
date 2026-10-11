# Review: slow Google Play checkouts and the 20-second limit (analysis only)

## Current behavior (confirmed in `src/lib/iap-android.ts`)
- `purchaseAndroid()` opens the Google Play sheet and immediately starts `waitForVerifiedEntitlement()`: a check every 8s (at 8s and 16s), with a limit at 20s.
- If checkout takes more than about 16–20s, the limit wins. The person sees "Google Play hasn't confirmed a purchase yet. If you completed it, tap Restore purchases."
- In that branch, `purchaseCall.catch(() => {})` throws away the native answer that arrives later. A real, paid purchase is not checked or saved in that session.
- It's recovered later by Restore purchases, or by opening the Plus or Profile screen again (both run the server check). The person is never charged twice and never loses the subscription.

## Pilot blocker?
**No.** Nothing in the app is locked behind Plus, so a pilot participant loses no features. The worst case is a confusing message for someone who chooses to pay. Telling participants they don't need to subscribe avoids it entirely.

## Options compared
- **A. Raise the limit (e.g. 45s):** one number changes. It covers most slow checkouts but not all (new card entry, 2-step checks). A cancel spins for up to 45s again.
- **B. Start the timer when the person returns to the app:** not possible without a new package and a new Android build. The project has no reliable app-return signal, and the sheet doesn't trigger the page's visibility change.
- **C. Keep 20s, but accept the late answer:** the cancel wait stays at 20s, and a slow purchase is caught when Google finally answers. **Recommended.**
- **D. Combine A and C:** more change than needed.

## Safety review of option C: APPROVE
- **Late result discarded today?** Yes, only by the `purchaseCall.catch(() => {})` in the `"unconfirmed"` branch. `fallback.stop()` only stops the timer, which is correct.
- **Double verification:** harmless. The server check is read-only apart from acknowledgement.
- **Double acknowledgement:** the server acknowledges only when Google still says "pending acknowledgement". A later Restore sees it already acknowledged and skips it. If both run at the same moment, Google rejects the second acknowledgement. That gets logged and changes nothing.
- **Unlocking from stale state:** none. Plus is saved only if the server confirms an active subscription for `next_sober_hour_plus` monthly/yearly with a future expiry. Pending, failed, rejected or never-answered results do nothing.
- **Memory leak:** none that matters. It's one small waiting step per purchase attempt, which ends when the native call settles. If the native call never settles, it's dropped when the app closes.
- **What the person sees:** the 20s message still appears. Plus shows as unlocked when they next open the Plus or Profile screen, or tap Restore. No screen files change.

## Exact proposed change (one file: `src/lib/iap-android.ts`)
1. Add a small helper `handleLatePurchase(purchaseCall, planKey)`:
   - waits for the native call; ignores a rejection
   - continues only if `purchaseState === "1"` and a purchase token exists
   - calls the existing `serverVerify(token)`
   - only if it returns `true`: `setCache(true)` and the diagnostic `PLAY_RESULT_SUCCESS { planKey, via: "late_purchase" }`
   - otherwise does nothing
2. In `purchaseAndroid()`, in the `winner.kind === "unconfirmed"` branch only, replace `purchaseCall.catch(() => {});` with `void handleLatePurchase(purchaseCall, planKey);`.

No change to the 20s limit, the 8s checks, the cancel/"not purchased" handling, the neutral message, monthly/yearly/trial, offer tokens, server verification, acknowledgement, Restore, iPhone, the website, other files, packages or Play Console. After approval: type check only, then stop. Nothing is published or built.
