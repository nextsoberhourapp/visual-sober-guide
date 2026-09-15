# Audit report — Apple purchase flow stuck on "Working…" (no code changed)

## The one finding that explains everything

The device was almost certainly running an **older copy of the Plus screen** than what is published now.

Evidence:

- In the **current** code, tapping Continue while the Apple prices show "—" shows a message and stops **before** the button can ever say "Working…". The button is only set to "Working…" after that check passes.
- On the device you saw the opposite: "Working…" appeared and stuck, and no message was shown.
- The old version set the button to "Working…" first and checked afterwards — exactly the behaviour you saw.
- The diagnostics block was also missing on the device, and it only exists in the newer code.

The live site is correct: I fetched https://www.nextsoberhourapp.com/plus and its served JavaScript and confirmed the new Plus code is there (diagnostics block text, "Waiting for approval from Apple.", "Restore purchases", the three new loading/unavailable messages, and the Apple purchase code with both product IDs). The page is served with no-cache headers and there is no service worker, so the most likely explanation is the app in TestFlight had not reloaded the new site yet (fully quit and reopen the app, do not just background it).

## Answers to your 25 items

1. **Diagnostics block in source?** Yes — `src/routes/plus.tsx`, lines 345-358, shown only on native iOS and only when at least one entry exists.
2. **In the live served bundle?** Yes — found in `/assets/plus-DEqpncf7.js`, and the Apple purchase code with both product IDs is in `/assets/index-CAgKqUhZ.js`.
3. **Is the in-memory diagnostics list reactive?** No. `diagLog` in `src/lib/iap.ts` is a plain array. Appending to it does **not** re-render the screen. The block only appears if some other state change happens to redraw the screen (products loaded, an error was recorded, or Continue was tapped).
4. **Smallest fix to make diagnostics reliably visible:** have the diagnostics helper notify the screen (a tiny subscribe callback), or have the Plus screen re-read the list on a 1-second interval while on native iOS. Small, contained to the two allowed files.
5. **Continue path:** tap → `onClick` → `setDiagTick` → `onContinue()` → three guards (still loading / temporarily unavailable / this plan unavailable) → `setBusy(true)` → `purchase(productId)` in `src/lib/iap.ts` → dynamic import of the plugin → `NativePurchases.purchaseProduct({ productIdentifier })` → `checkEntitlement()` → result branch.
6. **`busy` set true:** `plus.tsx` line 162, after all three guards.
7. **`busy` set false:** one place only — line 166, immediately after `await purchase(...)`. There is no `try/finally`.
8. **What can leave it stuck:** anything awaited between those two lines that never settles — the dynamic plugin import, `purchaseProduct`, or the entitlement read inside `purchase()`. A rejection is safe (it is caught); a promise that never settles is not.
9. **Where it hangs:** cannot be proven from here; with the old code the stall is inside `purchase()` → `purchaseProduct()` (called with no loaded product). Device diagnostics are needed to confirm.
10. **`getProducts()` behaviour:** unknown without device output. Prices showing "—" means the app has no product data, which is consistent with zero products returned, an error, or a call that never returns. No claim either way yet.
11. **Requested identifiers:** exactly `com.mmlegacyholdings.nextsoberhour.monthly` and `com.mmlegacyholdings.nextsoberhour.yearly` (`iap.ts` lines 110-112).
12. **Returned identifiers:** the code already records them (`IAP_PRODUCTS_RETURNED`), but only in the diagnostics block that was not visible.
13. **Field used for matching:** `identifier` — correct for @capgo/native-purchases 8.7.0 on iOS (the iOS code returns StoreKit products keyed by `identifier`, with `priceString` for the formatted price).
14. **Wrong field name?** No. `identifier`, `priceString` and `introductoryPrice` all match the plugin's iOS shape. `productType` is Android-only and correctly omitted.
15. **`purchaseProduct()` only after a real product?** In the current code yes. In the older code that the device ran, no — that is the bug you saw.
16. **Why no message appeared:** in the current code one of the three messages must appear. It did not, which again points to the device running the older build of the page.
17. **Was the selected product missing at tap time?** Yes — "—" is printed only when there is no Apple product for that plan.
18. **Was `busy` set before the missing-product guard?** In the current code, no. In the older code, yes — that is the stuck "Working…".
19. **Unresolved promise blocking cleanup?** There is no `finally` at all, so any never-settling await leaves the button stuck. Worth hardening regardless.
20. **Plugin version and calls:** @capgo/native-purchases 8.7.0. Used as `isBillingSupported()`, `getProducts({ productIdentifiers: [...] })`, `purchaseProduct({ productIdentifier })`, `restorePurchases()` — all match the installed plugin.
21. **Plugin bundled in Build 5?** The package is installed and the iOS sync step runs in the build, so it should be present; this can only be confirmed by on-device diagnostics.
22. **Can the live web code reach the plugin?** Yes, in principle — the app loads the live site inside the native shell and the Capacitor bridge is available to it. Unconfirmed at runtime for the same reason.
23. **Stale-code mismatch:** the live site matches current source; the **device** did not match the live site. That is the mismatch.
24. **Android:** untouched — nothing in this audit changed any file.
25. **App Store Connect:** not blamed. No runtime evidence points there.

## Take Photo crash (Apple Build 4)

Separate issue. It needs a new iOS binary — the camera permission text was already added to the iOS build configuration, so it ships with the next build. Nothing to change on the website for it.

## Recommended next steps (nothing done yet, awaiting your approval)

1. Fully quit the TestFlight app and reopen it, then retest Continue. If the diagnostics block now appears, the device was simply on the old page.
2. If it still misbehaves, apply three small hardening changes in `src/routes/plus.tsx` and `src/lib/iap.ts` only:
   - make the diagnostics block update live as entries are added;
   - always clear "Working…" when the purchase call finishes or fails;
   - give the Apple calls a time limit so a call that never answers shows a plain message instead of hanging.

No code changed. No Codemagic build started.
