# Sober Hour Plus — Paid Explore / Do / Find me something to do (Phases A + B)

Draft-only. No publish, merge or deploy. Purchase, restore, entitlement verification, pricing, store links, ManageSubscription and native packages are not touched.

## What I checked in the code
- `checkAndroidEntitlement` already tells the two cases apart inside the Android code. If Google Play or our server cannot answer (timeout, network, server error), it returns the **last confirmed status** (`nsh.plus.android`). It only clears that saved status after a confirmed "no active subscription". The iOS check does the same.
- The gap is in `checkAccess()` (src/lib/access.ts): its outer `catch` returns **free**. Tester codes already have a 72-hour grace period.
- `usePlusAccess` starts with the saved status and `checking: true`. PlusRoute will not show content before the check finishes.
- `ALWAYS_FREE_ROUTES` includes `activities` and `index`. Gameday and game-plan are not on it, so Phase B changes nothing there. Phase C must take `activities` off the list.
- home-cleanup test: Home must not read `usePlusAccess` or `lib/access`, and the Plus bar wording is checked.

## Offline rule (smallest safe change)
- Android/iOS purchase and restore logic stays as it is.
- `checkAccess()`'s outer `catch` returns `cachedAccess()` (last confirmed status) instead of free. A confirmed "not subscribed" still returns free.
- PlusRoute adds a 20-second timeout. If the check has not finished by then, it uses `cachedAccess()`.
- Side effect: on Saved Plans, an unexpected error now keeps the last confirmed status. This will be noted in the report.

## Phase A — files
1. `src/lib/plus-features.ts`: add `gameday`, `faith`, `drinks`, `animals`, `activities`, `pickHome` (keep `savedPlans`).
2. New `src/lib/free-pass.ts`: `freePassState(path)` and `hasFreePass(currentPath, state)`, which is true only for an exact path match. The pass lives in the history entry, so Back and Refresh keep it.
3. New `src/lib/plus-previews.ts`: the six title + line texts, word for word.
4. New `src/components/PlusRoute.tsx`:
   - free pass → content right away, no check
   - otherwise a neutral placeholder until `checkAccess()` finishes
   - plus → content
   - free → preview: in the app, "Unlock with Plus" → /plus. On the website, the Android line + "Get it on Google Play". Then "Back to Now" → /, then "Need help right now? Go to Support" → /support.
5. `src/lib/access.ts`: the one-line catch change.
6. Saved Plans' PlusGate is not changed.
7. New tests `plus-route.test.tsx` and `free-pass.test.ts` cover all the cases you listed, plus the website vs app buttons.

## Phase B — files
8. `src/routes/index.tsx`: new Home order, with the Plus bar moved above the Find me card. Game day tile only: a fixed "PLUS" label and a "What's this?" line, and the whole tile is one link to /gameday. Home still does not read the subscription status.
9. `src/routes/gameday.tsx`, `src/routes/game-plan.tsx`: wrap the content in `<PlusRoute feature="gameday">`.
10. Tests that change: `home-cleanup.test.ts` (order + Game day label) and `access.test.ts` (catch → cached). always-free stays the same.
11. Full test suite + typecheck, plus 412×915 Light and Dark screenshots of the Explore grid and the /gameday preview. Then commit, report and stop.

## Later phases (not built now)
- C: same tile design on Faith & quiet, Drink ideas, Animal lovers, Activities and the Find me card. PlusRoute on /faith, /mocktails, /animals, /activities, and remove `activities` from `ALWAYS_FREE_ROUTES`. The /pick route stays free, and only the Home card shows the pickHome preview.
- D: free-pass links + Back/Refresh/Home tests.
- E: Plus page and Welcome/Help wording.

## Credit estimate
A ≈ 3, B ≈ 2.5–3.5 → A + B ≈ 5.5–6.5 (target 5–7, limit 20).
