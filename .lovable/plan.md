# Updated audit: Google Play 1.0.2, the cancel delay, and the diagnostics panel

Plan only. Nothing has been edited, built, published, deployed or updated.

## 1. Your production test results for version 1.0.2
I can't see phone runs, so I'm recording these as **your confirmed test results**. The current code supports each one:
- **Monthly and yearly purchases, and the 7-day trial:** the yearly plan uses the `yearly-free-trial` offer when Google offers it, and falls back to standard yearly if not.
- **Server verification showed SUBSCRIPTION_STATE_ACTIVE:** Plus unlocks only when the server says active.
- **Restore with nothing active and with an active purchase:** it shows "No active subscription found" or unlocks Plus.
- **Monthly test renewal, return to Free after expiry, and Plus kept after restart:** status is re-checked by the server each time the Plus or Profile screen opens.
- Codemagic is set to version 1.0.2, build number 3. That matches your tests.

**None of this logic will change:** purchase, restore, pricing, trial, verification and entitlement.

## 2. The cancel / back-out delay

**What the code does today when the Google Play sheet is dismissed:**
- **Path A:** the add-on reports "Purchase is not purchased". The app checks Google once, which takes a few seconds at most, and finds nothing. The spinner then clears quietly. This path is fast.
- **Path B:** the add-on never reports back after a dismiss. The app checks Google every 8 seconds. "None" is never treated as a cancel, so the spinner stays until the **90-second** way out shows "Google Play hasn't confirmed a purchase yet…".
- A long wait therefore almost certainly means Path B. This project has no app-return signal from the phone. The only option, `@capacitor/app`, isn't installed, and adding it would mean a new package plus a new AAB.

**Smallest proposed fix (one number in one file):**
- In `waitForVerifiedEntitlement()` in `src/lib/iap-android.ts`, shorten the way out from **90 seconds to 20 seconds**.
- If the person cancelled, the spinner clears after about 20 seconds with the same neutral message. It is still never treated as a cancel.
- **Successful purchases:** unchanged. If the add-on answers, or the 8-second check finds a server-verified active subscription first, Plus unlocks exactly as today. A purchase that takes longer than 20 seconds shows the neutral message, and Plus still unlocks through Restore or when the Plus/Profile screen re-checks.
- Pending, Restore, verification, pricing and the trial are unchanged.
- This is honestly a shorter time limit, not true detection of the dismiss. True instant detection would need the new package and a new AAB, so it isn't proposed.

**Optional first step (no code):** do one cancel on the phone and read the last diagnostics lines.
- `PLAY_RESULT_NOT_COMPLETED` means Path A.
- `PLAY_RESULT_UNCONFIRMED … did not settle` means Path B.
- This confirms the cause before anything is edited.

## 3. Hiding "DIAGNOSTICS (TESTING ONLY)" from production users
- The panel is drawn in `src/routes/plus.tsx` (around lines 465–484) and shows to every Android and iPhone app user.
- **Smallest change:** show the panel only to beta testers.
  - Read the existing `isBetaTester()` once after the screen loads.
  - Add it to the panel's condition.
  - Everyone else stops seeing the panel. Nothing else on the screen changes.
- Simpler alternative: remove the panel for everyone. This also removes your on-phone troubleshooting.

## Files that would change (after your approval)
- `src/lib/iap-android.ts`: one number, the 90-second limit becomes 20 seconds, plus its comment.
- `src/routes/plus.tsx`: the diagnostics panel condition only, plus one small step on load that reads tester status.
- Nothing else changes: no packages, no AAB, no Play Console, no iPhone billing.
- After editing: a type check only, then stop for your approval before publishing.
