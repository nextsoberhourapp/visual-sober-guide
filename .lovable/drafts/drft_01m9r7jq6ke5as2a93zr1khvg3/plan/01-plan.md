# Sober Hour Plus member indicator on Home (plan only)

## Findings from the code (item 5)

All from `src/lib/access.ts` unless noted.

- **a. Expired or cancelled.** On Android, `checkAndroidEntitlement` (iap-android.ts ~363–374) asks the server about each active purchase. If Google says it's not entitled, it saves "not Plus" (`setCache(false)`), so the next check returns free and the indicator goes away. Cancelling alone doesn't remove access: Google keeps reporting entitled until the paid period ends, and the indicator goes away at the first check after that. Whether Google's grace periods count as entitled is decided in play-billing.server.ts, which I have not reviewed in this turn: NOT VERIFIED. iOS works the same way through `cachedPlus`/`checkEntitlement` (lines 42, 65).
- **b. Offline / Play check can't finish.** If the server can't answer (`ok === null`) or the call throws, the last confirmed status is used (iap-android.ts 372, 377; access.ts 68). A confirmed Plus member who goes offline keeps Plus.
- **c. While checking.** `usePlusAccess` (82–106) starts as FREE. When the screen opens it switches straight to the saved status with `checking: true` (line 95), then shows the live result. So a past-confirmed member sees Plus right away, and a free user never sees Plus at any point. A new purchase that isn't confirmed yet stays free until a check confirms it.
- **d. Website, no tester code.** `needsCheck()` (73–80) is false, so the app runs no check and the user is always free. Website subscribers who bought through Google Play are not recognised on the website, and this plan doesn't change that.
- **e. Tester / organization codes.** `testerAccess` (50–58): if the server says a code was revoked, expired or paused, the user is free right away. If the server can't be reached, access lasts 72 hours from the last successful check (`TESTER_GRACE_HOURS`, 13, 33–35, 43). After that the user is free. There's no separate "organization or sponsored" code type in this file. Organization codes count only if they're issued as these same tester codes: NOT VERIFIED.

**Recommendation:** use `usePlusAccess` as it is. It's already the shared check that Saved Plans and PlusGate use. The indicator and the Plus-member wording would show only when `level === "plus"`. "Checking" changes nothing: the saved status shows until the live check finishes.

## What changes (Home only, src/routes/index.tsx)

1. **Header (line ~112):** next to "Next Sober Hour", show a small crown icon and the words "Sober Hour Plus" in small text, on the same line. Only Plus members see it, and it adds no height to the page. The 988 / Uber / Lyft / Safe person row and the "I NEED HELP NOW" card don't move.
2. **Plus bar (252–260):** Plus members see "You have Sober Hour Plus" and the bar still links to /plus, where "Manage or cancel subscription" stays as it is. Everyone else sees "Sober Hour Plus: see what's included", unchanged.
3. **Find me something to do (263–281):** for Plus members, hide the PLUS tag and "What's this?".
4. **Explore tiles (95–102, 289–293):** pass `plus={!isPlus}`, so Plus members don't see the PLUS tag or "What's this?" on Game day, Drink ideas, Animal lovers or Activities.
5. **HomeFeaturedPair (components/HomeFeaturedPair.tsx:34, 45):** the Dating & confidence tile also has a "PLUS" tag and a preview line. Hide the tag for Plus members and keep the line.
6. **Do tab and /find-something:** no PLUS tags or "What's this?" found there. /find-something already lets Plus members straight in through PlusRoute. No change.

No change to iap.ts, iap-android.ts, play-billing.server.ts, access.ts, plus.tsx, profile.tsx or any crisis, emergency or always-free screen.

## Tests

- **home-cleanup.test.ts:**
  - Line 43–45, "Home and You never read the shared Plus check", is replaced by "Home reads only usePlusAccess; You never reads it". The test still forbids `lib/access` in profile.tsx, and Home may import only `usePlusAccess`.
  - Line 36–40 stays, so the free wording is still checked. The test also allows "You have Sober Hour Plus".
  - The order test (91–92) still uses the free wording.
  - Every other assertion stays as it is.
- **New `home-plus-indicator.test.tsx`** (`usePlusAccess` mocked):
  - The indicator shows for Android Plus, iOS Plus and tester Plus.
  - Free users don't see the indicator, keep the free bar wording, and still see the PLUS tags and "What's this?".
  - While checking with no saved Plus status, the indicator is hidden and the free prompts show.
  - After it changes from Plus to free (expired), the indicator is hidden.
  - For Plus members, there's no PLUS tag or "What's this?" on the Find card, the 4 tiles or Dating.
  - The 988 row and "I NEED HELP NOW" show in every state.
- always-free.test.ts and manage-subscription.test.tsx run unchanged and must pass.
- Phone-size screenshots in Light and Dark, for both free and Plus (simulated tester state). Evidence will be labelled "browser preview" and "automated tests", not as a test on an installed app.

## Build cost estimate

About 2–4 credits: one file change, a small component tweak, one test edit, one new test and screenshots.
