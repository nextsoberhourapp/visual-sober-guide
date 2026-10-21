# Speed Pass 1: load the AI choice drawer only when it opens

This plan covers one change only. The performance findings and measurements from the audit stay the same. Nothing here touches AI consent logic, wording, Maps, query caching, privacy, billing, voice, fonts, route splitting or providers. Nothing is published.

## Why
`AiChoiceSheet.tsx` imports the drawer parts directly, so the 20.7 KB gzip (67 KB raw) `drawer` chunk downloads on every AI screen: pick, animals, confidence, blueprint, game-plan, guide, profile, the Moment result and the faith flow. That happens even when consent is already decided and the sheet never shows.

## What changes
0. **New `src/lib/ai-choice-copy.ts` (tiny, no imports):** the wording constants move here unchanged: `AI_CHOICE_SHORT`, `AI_SENT_FIELDS`, `AI_GUIDE_WARNING`, `AI_CHOICE_DETAIL`, `AI_OFF_TEXT`, `AI_OFF_LINK`, `AI_UNAVAILABLE_TEXT`. `AiChoiceSheet.tsx` re-exports them, so existing imports and tests keep working.
1. **`src/components/AiChoiceSheet.tsx` (stays always loaded):**
   - Keeps everything that runs consent, unchanged and where it is today:
     - `AiChoiceHost` and how it works out `sheetOpen` (via `useAiSheetHost()`)
     - `useAiConsent()` and the invalidation of "AI off" results when consent turns "yes"
     - `AiNeutralState`
   - Imports the wording from `@/lib/ai-choice-copy`.
   - Removes its direct import of `@/components/ui/drawer`.
   - Adds `const AiChoiceDrawer = lazy(() => import("./AiChoiceDrawer"))`.
   - `AiChoiceHost` renders `<Suspense fallback={null}><AiChoiceDrawer open={sheetOpen} /></Suspense>` only after `sheetOpen` has been `true` at least once while this host is mounted. A local `useState` flag records that, and it never resets while the host is mounted. That keeps the close animation working. If `sheetOpen` has never been true, nothing is rendered and the drawer chunk is never requested.
2. **New `src/components/AiChoiceDrawer.tsx` (loaded on demand):** the current `AiChoiceSheet({ open })` drawer layout moves here unchanged:
   - same wording, imported from `@/lib/ai-choice-copy`, never from `AiChoiceSheet.tsx`
   - same SEE WHAT'S SENT / BACK view switch
   - same USE AI IDEAS / USE BUILT-IN IDEAS buttons
   - same `onOpenChange`, where closing calls `answerAiChoice("dismiss")`

   `AiChoiceSheet` stays exported from `AiChoiceSheet.tsx` as a lazy wrapper of the same drawer, so existing imports and tests keep working.

**Import graph, with no cycle:**

```text
ai-choice-copy.ts  <-  AiChoiceSheet.tsx  --lazy-->  AiChoiceDrawer.tsx
       ^                                                    |
       +----------------------------------------------------+
```

`AiChoiceDrawer.tsx` imports only `ai-choice-copy`, `ai-consent`, `ui/drawer`, `lucide-react` and `react`.

## Unchanged (explicitly)
`useAiSheetHost()`, `useAiConsent()`, `answerAiChoice()`, `ensureAiConsent()`, host registration and unregistration, consent waiters, consent invalidation, `src/lib/ai-consent.ts`.

While the drawer chunk is loading, nothing resolves consent: waiters stay pending, the same way they do while the sheet is open today. So no AI request can go out.

## Expected behavior
- **Saved "yes":** the drawer chunk is never requested.
- **Saved "no":** the drawer chunk is not requested, unless the person opens the AI choice from You. That happens through the existing path that sets `sheetOpen`, which loads it at that point.
- **Fresh user:** the existing host and waiter logic opens the choice flow as it does today. The drawer chunk is requested only when `sheetOpen` becomes true. It shows after one small request (about 21 KB), with no AI content while loading and no stuck loading.
- **No early preload:** the drawer is never fetched just because consent is unanswered (null). It loads only when the sheet is actually being shown.
- **No AI call** before USE AI IDEAS.

## Tests (`src/__tests__/ai-choice-sheet.test.ts` + `src/__tests__/ai-consent-host.test.ts`)
`AiChoiceDrawer` is mocked with `vi.mock`, using a spy that counts how often the module loads. All AI and network calls are mocked; no packages are added.
1. Consent "yes": drawer module not requested.
2. Consent "no": drawer module not requested.
3. Fresh consent: drawer module requested when the sheet opens.
4. While the drawer is loading: consent waiter still pending, no AI request.
5. USE AI IDEAS: consent becomes "yes" and the normal AI request goes out.
6. USE BUILT-IN IDEAS: consent becomes "no" and no AI request goes out.
7. Dismiss: calls `answerAiChoice("dismiss")`, stores no consent value, consent stays unanswered (null), no AI request goes out, and the next eligible AI attempt may show the consent choice again. Dismiss is never changed to "no".
8. The faith and Moment flow (`SpiritualFlow`, `MomentResult`) still opens the consent sheet through its host.
9. The full existing suite passes, including consent, privacy, wipe, AI payload and Maps.

## Measure before and after
- **Production build in a separate copy:** confirm `drawer-*.js` is no longer a static import of `pick`, `animals`, `confidence`, `blueprint`, `game-plan`, `guide`, `profile`, `MomentResult` or `SpiritualFlow`.
- **Phone-size browser run** (390x844, slow 4G, empty cache), opening `/pick` with saved "yes" and then with no saved consent:
  - check the drawer request is absent or present as expected
  - time until the first card appears
  - check the sheet appears and both buttons work

## Files
- `src/lib/ai-choice-copy.ts` (new)
- `src/components/AiChoiceSheet.tsx` (edit)
- `src/components/AiChoiceDrawer.tsx` (new)
- `src/__tests__/ai-choice-sheet.test.ts` (edit)
- `src/__tests__/ai-consent-host.test.ts` (edit, for test 8 if it fits better there)
