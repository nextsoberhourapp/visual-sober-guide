# Android: stop a cancelled Google Play purchase from locking the Plus screen for 3 minutes

Explanation only. Nothing is changed until you approve.

## Why it happens today
In `src/lib/iap-android.ts`, `purchaseAndroid()` races the native purchase call against `waitForVerifiedEntitlement()`. That helper only ever finishes one of two ways: "verified", when the server confirms an active subscription, or "timeout" after 3 minutes. If the user cancels and the native call never reports back, nothing can say "the user came back with no purchase". So the screen waits the full 3 minutes.

## Answers

**1. What code changes:** only `waitForVerifiedEntitlement()` and the result handling right after it in `purchaseAndroid()`, both in `src/lib/iap-android.ts`. The helper gets a third result, "returned_no_purchase". It's used only after the user has left for the Google sheet and come back, and two checks a few seconds apart both find no purchase. `purchaseAndroid()` maps that result to `{ status: "cancelled" }`, which the Plus screen already handles: the spinner clears and no error shows. Nothing else changes.

**2. Detecting the return:** the original idea was to rely on `visibilitychange`. The verification below shows that signal can't be trusted for this sheet, so the fix changes to the approach in "Revised approach".

## Verification findings
- **No proof that visibilitychange fires.** I have no phone run or logs showing it. The preview logs contain no PLAY_ lines.
- **Probably doesn't fire.** Google's purchase sheet is a see-through overlay on top of our app, not a separate full-screen app. Our app stays drawn underneath, so the web page usually isn't told it went "hidden" or "visible". That likely explains the 3-minute wait you saw: the recheck tied to coming back never ran.
- **No native app-resume event is available.** The project has Capacitor core, Android, iOS, Geolocation, Haptics and Share, but not the App add-on that provides `appStateChange`/`resume`. Using it would mean a new package and a new Android build, so it's off the table. A native resume event wouldn't reliably fire for a see-through overlay either.
- **What the add-on actually does on cancel** (checked in its Android source): when the user closes the sheet, Google reports a cancel and the add-on rejects the purchase with the message "Purchase is not purchased". Our code only treats messages containing "cancel" as a cancellation. So when this message does come back, the user sees "Google Play couldn't complete that purchase" instead of a quiet cancel. The 3-minute hang happens only when that message never arrives.

## Revised approach (no new package, Android-only)
1. Treat the add-on's "Purchase is not purchased" rejection as a cancel. Before doing that, run one check with Google and the server. If an active purchase is found, it's still a success, so a real buyer is never told they cancelled.
2. Replace the "wait for the app to come back" signal with a short check that doesn't depend on any app event. About 20 seconds after the sheet opens, check every 5 seconds: ask Google Play for purchases, then confirm with the server.
   - Active → success (still only after the server confirms).
   - Pending → waiting.
   - No purchase found on several checks in a row while the screen is in front → treat as cancelled, so the screen stops waiting.
   - Server unreachable → keep waiting. The 3-minute last resort stays.
   - Risk: someone still sitting on the Google sheet past that window would have the spinner clear behind it. If they then buy, the existing reopen/Restore check unlocks Plus after the server confirms it.
3. `visibilitychange` stays as an extra trigger for an immediate check, not as a requirement.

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
