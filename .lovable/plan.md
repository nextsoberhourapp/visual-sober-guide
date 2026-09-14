# Fix Build 5 — Cancelled Apple purchase lands on Profile/You

## Audit findings (verified)

1. **The current cancel code cannot navigate.** In `src/routes/plus.tsx`, `onContinue()` handles a cancelled purchase with `setNotice(null)` and nothing else — no `navigate`, no `Link`, no `window.location`. I checked every committed version of the paywall and `src/lib/iap.ts`: none ever navigated after a cancel. The plugin rejects cancels with `"User cancelled"`, which `iap.ts` correctly maps to `{ status: "cancelled" }`.

2. **The real culprit: the live site the iOS app loads is stale.** The iOS app loads your published website (`www.nextsoberhourapp.com`). I downloaded the paywall script actually being served: it is the **old display-only paywall** — its Continue button is a plain link to `/profile` (`src/routes/plus.tsx` old line: `<LinkButton to="/profile">`), and the entire published bundle contains **zero** purchase code (no product loading, no Restore, no cancel handling). So the app your testers ran shows behavior from an outdated publish of the site, not from the current code. That stale/mid-update publish is what dumps people on the Profile/You page.

## Fix

1. **`src/routes/plus.tsx` — harden the cancel branch (the requested code fix):**
   - Make the `cancelled` branch an explicit `return` with a comment ("stay on Plus, never navigate"), so no future edit can fall through to another outcome.
   - No other logic changes: success still refreshes Apple's entitlement state, pending still shows "Waiting for approval from Apple.", errors still show the plain message, all staying on Plus.

2. **Publish the current app** so the live site the iPhone/iPad app loads contains the real StoreKit paywall. This is the step that actually removes the Profile redirect on device — the current code already behaves correctly, but testers were running the old published page.

3. **Verify after publish:** fetch the live `/plus` page and confirm the served bundle contains the purchase code ("Restore purchases", "Waiting for approval from Apple") and that the native Continue is a button, not a Profile link.

## Explicitly unchanged

Apple product IDs, the purchase plugin, Restore Purchases, entitlement logic, pricing, free-trial logic, camera fix, Safari-launch fix, location permissions, Stripe iOS hiding, Android, web behavior (the non-native Continue→Profile link stays exactly as it is), branding, unrelated navigation, Codemagic config, build-number logic, signing, archive/export.

## Report after applying

File/line that caused the redirect, the exact change, confirmation cancel/success/pending/error all stay on Plus, confirmation Android/web untouched, and exact files changed. No Codemagic build will be started.
