# Batch A: Plus Access Foundation

## Step 0 blocker (read first)
I can't create or switch to a branch named `feature/plus-access-foundation` from here. In this project, Lovable manages branches itself, and I'm not allowed to run branch commands. Your instructions say to stop in that case, so I have changed nothing.

Two ways forward:
1. You create `feature/plus-access-foundation` from `main` (3be95f4) on GitHub and switch this project to it. Then reply "approved".
2. Or reply "approved, work here". I'll build in this Preview, which is at 3be95f4 now. You can move the work to a branch afterward.

I won't publish or merge either way, and I won't touch `fix/android-location-permission-launch3`.

## Checks already done (read-only)
- All 23 always-free screens exist in src/routes. None are missing.
- These already exist and will only be imported, never changed: isNativeAndroid / isNativeIOS (native.ts), checkAndroidEntitlement / cachedAndroidPlus (iap-android.ts), checkEntitlement / cachedPlus (iap.ts), getBeta / revalidateBeta (beta.ts).
- beta.ts writes `nsh.beta.checkedAt` and clears it when a code is removed.

## What I'll build (exactly 6 new files, no edits to anything else)
1. `src/lib/access.ts`: the types, `TESTER_GRACE_HOURS = 72`, cachedAccess(), checkAccess() and usePlusAccess(). They follow rules a through d in the order you gave. A store subscription takes priority over tester access. Tester access is decided only by getBeta() and the checkedAt time, never by what revalidateBeta() returns. Every error falls back to Free. The hook rechecks when the app comes back to the foreground and cancels safely when it closes.
2. `src/lib/plus-features.ts`: PLUS_FEATURES (savedPlans) and the 23 ALWAYS_FREE_ROUTES.
3. `src/components/PlusGate.tsx`: a calm loading state, the native preview card with a link to /plus, and the website card with the Google Play link. No prices. It uses the existing visual components. Nothing uses it yet.
4. `src/__tests__/access.test.ts`: all 15 cases you listed.
5. `src/__tests__/always-free.test.ts`: a check that blocks any always-free screen from using PlusGate or usePlusAccess.
6. `src/__tests__/plus-gate.test.tsx`: the 4 cases you listed.

## Final report
Full test suite and type check results, the list of changed files (must be exactly these 6), proof that no existing file imports the new ones, and confirmation that nothing was published or merged and no billing file changed.
