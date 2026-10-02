# Android: stop a cancelled Google Play purchase from locking the Plus screen for 3 minutes

Explanation only. Nothing is changed until you approve.

## Why it happens today
In `src/lib/iap-android.ts`, `purchaseAndroid()` races the native purchase call against `waitForVerifiedEntitlement()`. That helper only ever finishes one of two ways: "verified", when the server confirms an active subscription, or "timeout" after 3 minutes. If the user cancels and the native call never reports back, nothing can say "the user came back with no purchase". So the screen waits the full 3 minutes.

## Answers

**1. What code changes:** only `waitForVerifiedEntitlement()` and the result handling right after it in `purchaseAndroid()`, both in `src/lib/iap-android.ts`. The helper gets a third result, "returned_no_purchase". It's used only after the user has left for the Google sheet and come back, and two checks a few seconds apart both find no purchase. `purchaseAndroid()` maps that result to `{ status: "cancelled" }`, which the Plus screen already handles: the spinner clears and no error shows. Nothing else changes.

**2. Detecting the return:** yes. The code already listens for the app becoming visible again (`visibilitychange`). Inside the Android app's web view, that fires when the Google Play sheet closes and the app resumes. I'd keep using that signal, with no new packages. The code also records that the app actually went hidden first, so a stray event before the sheet opens can't count as a return.

**3. Rechecking before deciding:** yes. After the return, it waits about 3 seconds and runs the existing `checkAndroidEntitlement()`. That asks Google Play for the user's purchases and sends each token to the server check. If nothing is found, it waits about 5 more seconds and checks once more, because Google can be slow to list a brand-new purchase. Only then does it decide.

**4. Unlock rule:** unchanged. Plus unlocks only when the server confirms an active subscription with Google.

**5. No purchase found:** the spinner clears and the attempt counts as cancelled, about 8 seconds after returning instead of 3 minutes. Two safety cases are kept separate:
- If Google lists a **pending** purchase, the existing "waiting" message shows instead of "cancelled".
- If the server **couldn't be reached** (an error, not a "no"), it is not treated as cancelled. It keeps waiting as it does today, so a real buyer is never told they cancelled.

**6. Effect on other flows:** none.
- The monthly and yearly purchase calls, product ID, base plans, offer tokens, server check, acknowledgement, Restore Purchases, the Profile Plus display and all iPhone/Apple code stay the same.
- If the native call reports back normally, it still wins the race exactly as now.
- A successful purchase found on return still resolves "verified" first.

**7. Shortening the timeout, or detecting the return?** Detecting the return. The 3-minute limit stays as a last resort for cases like the server being unreachable. The new path ends the wait because the user has come back from Google and both checks show no purchase.

**8. Android-only?** Yes. The change sits inside Android-only code that runs only when `isNativeAndroid()` is true. iPhone, the website and every other feature are untouched.

## Technical details
- In `waitForVerifiedEntitlement`: track `wentHidden`. On visible + `wentHidden`, schedule check A (3s) and check B (+5s).
- The check needs a three-way answer: verified / none / unknown. Add a small internal variant, `probeAndroidEntitlement()`, next to `checkAndroidEntitlement`. It returns "active" | "none" | "pending" | "unknown" and reuses the same `getPurchases` + `serverVerify` logic. `checkAndroidEntitlement()` keeps its current behaviour and return type, so Restore and Profile are unaffected.
- "none" twice → resolve "returned_no_purchase". "pending" → resolve "pending". "unknown" → keep waiting (8s poll and 3-min timeout unchanged).
- Add a diagnostics line `PLAY_RETURNED_NO_PURCHASE`, with no tokens.
- After editing: type check only. No publish, build or Play Console changes.
