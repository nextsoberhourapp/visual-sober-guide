# Two edits only: shorter cancel wait, and diagnostics panel removed

Your production cancel test confirmed Path B: the add-on doesn't answer after the purchase sheet is dismissed.

## Edit 1: `src/lib/iap-android.ts`
- In `waitForVerifiedEntitlement()`, change the time limit from `90000` to `20000` (90 seconds to 20 seconds).
- Update only its comment ("after 90s" becomes "after 20s").
- Result: after a cancel, the spinner clears within about 20 seconds with the existing neutral message. Successful and pending purchases are handled exactly as today.

## Edit 2: `src/routes/plus.tsx`
- Remove the "Diagnostics (testing only)" panel for everyone (around lines 465–484), along with its comment.
- No beta-tester logic is added. Nothing else on the screen changes.

## Not changed
Purchase logic, Restore Purchases, pricing, trial handling, server verification, entitlement logic, packages, Capacitor add-ons and Play Console settings.

## After editing
- Run a type check only.
- Report the exact files and lines changed, then stop.
- Nothing is published, built or deployed, and no new AAB is made.
