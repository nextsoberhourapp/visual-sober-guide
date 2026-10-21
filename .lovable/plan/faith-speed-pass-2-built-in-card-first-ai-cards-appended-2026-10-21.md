# Faith Speed Pass 2 — built-in card first, AI cards appended

Faith & Quiet only. Preview only, nothing published.

## What changes for the person

- After the last Faith choice, a matching built-in faith card shows **at once**, with no loading placeholder.
- If AI is already on ("yes"), a small quiet line says more personal ideas are on the way. When they arrive, they are **added after** the cards already in the deck, each with a small "AI-personalized idea" label. The card on screen never changes.
- If AI is unanswered, off, dismissed, or the choice sheet is still loading, the person sees built-in cards only and no "AI is loading" line. The consent sheet behaves exactly as today.
- If the AI fails, times out or returns nothing, the built-in cards stay usable and no error screen blocks them.

## Current code facts this relies on (verified)

- `faithFallbackCards()` (`src/lib/faith-fallbacks.ts`) already matches the need, energy, feeling and reading style. Verses come from `pickScriptureCandidates()`, which filters **strictly by the chosen tradition** and returns no verse for "Other" or no tradition. So built-in cards can never carry another tradition's text; at worst a card has no verse (neutral fallback).
- Today `usingFallback = !ai.isFetching && aiItems.length === 0` (`SpiritualFlow.tsx` ~310) hides that deck while the AI works, and `SkeletonCard` shows instead (~595).
- `withAiConsent()` (`src/lib/ai-consent.ts`) drops late replies after the screen is left, AI is turned off, Delete Everything, or the consent version changes. The query key (~230) already includes consent state, tradition, need, minutes, energy, body, reading style, feeling and batch, so changed choices cancel the old request.
- AI quotes are already replaced with stored wording or dropped on the server, so AI can't add unchecked scripture.
- Photo choice (`deckImages`) walks cards in order, so adding cards at the end doesn't change photos already given out.

## Deck merge rule (exact)

```text
deck = builtIn                                   (stable for this set of choices + batch)
when AI query resolves with adventures (and withAiConsent did not return AI_OFF):
  aiCards = filterRepeats(ai, profile.rejected)  (existing skipped-card filter)
          minus cards whose normalized title matches any deck title
          minus cards whose verified quoteSource/passage matches any deck quoteSource
  (no tradition keyword filter; quotes are trusted only through the existing
   server-side verified quote matching for the selected tradition)
  aiCards keep their own verified quote or none — they no longer borrow
          built-in verses (those are already in the deck, so borrowing would duplicate)
  deck = builtIn ++ aiCards, tagged source: "ai"
index i is never changed by the append; card at deck[i] is identical before/after
```

- "Normalized" means lowercase, with punctuation and extra spaces removed. A match is exact equality after that.
- AI card titles and "why" text are not word-filtered. Scripture protection stays the existing server rule: a quote outside the selected tradition's verified list is removed and not shown.
- The deck is kept in a small local state keyed by the query key (without consent state). That way, changing a choice or tapping shuffle resets to a fresh built-in deck and card 1, as today.
- **Built-in deck is frozen** for the current choice set + batch. It is built once and stored. Consent changes, likes, skips and other profile updates never rebuild or reorder it (today it is a `useMemo` that also re-runs on unrelated changes and re-rolls verses).
- **Appended AI cards are frozen.** Skipped-card and duplicate filtering runs once, when the reply arrives. The result is stored for this choice set and is not recomputed when `profile.rejected` changes later.
- **Handlers work by card ID.** Show me another, skip and continue look up the current card by its ID, not its array position. The visible card never changes because the profile updated.
- **No new tradition keyword filter, and no client-side tradition word filtering.** Current behavior is preserved, and scripture protection stays the existing server-side verified quote matching.
- **"More personal ideas are on the way" line:** shown only while consent is exactly "yes" and the AI request is actively pending. It is removed immediately on success, error, timeout, empty reply, abort, consent change, unmount or wipe.
- **Zero persistence confirmed active:** `src/lib/query-persist.ts` saves nothing and `__root.tsx` removes the old `nsh.query-cache` on every app open (plain `QueryClientProvider`). AI results are not automatically persisted merely because they arrive or are appended; the appended deck itself remains screen-memory only. The existing rejected-card behavior is unchanged: if the user explicitly skips/rejects a card, its title may be stored locally in `profile.rejected` as it is today. This pass adds no new persistence and does not persist the AI response, deck or query result.

## Race conditions found

1. **End of built-in deck while AI is in flight.** Today "Show me another" on the last card bumps `batch`, which changes the query key and cancels the pending AI request. Fix: while consent is "yes" and the request is still running, the last built-in card wraps to card 1 instead of bumping `batch`. Shuffle and Try Again keep today's behavior.
2. **Built-in verse reused by AI cards.** The current backfill (`fallback[n++]`) gives AI cards built-in verses. With both decks showing, the same passage would appear twice. Fix: covered by the merge rule above.
3. **Card counter and dots grow.** "2 of 5" becomes "2 of 9" and more dots appear. The visible card doesn't change. The counter isn't announced (no live region exists), so focus and screen-reader position don't move.
4. **Duplicate request pairs** seen in service logs remain out of scope. Retry/refetch behavior is unchanged. Tests only verify that this Speed Pass does not increase request count over the current mocked baseline, and that wrapping the built-in deck while a request is pending does not trigger an additional request.

## Labels

- AI cards: one small chip, "AI-personalized idea", near the title.
- The verse block on an AI card keeps its source line with no AI label, because the wording comes from the checked list.
- Built-in cards: no chip. The existing "We keep these five ideas ready" note shows only when AI is not "yes" or has finished with nothing.

## Secular ("Spiritual, not religious") path

The same built-in-first behavior applies to the secular path, so no part of Faith & Quiet waits on the AI reply:
- Its existing local deck (`secularFallbackCards`) shows immediately, frozen for the current choice set + batch.
- If consent is exactly "yes", the existing secular AI request runs behind the same `withAiConsent()` guard, with the same query key and payload fields.
- Valid AI ideas are appended after the stable built-in deck using the same merge rule: skipped-card filter, normalized duplicate titles, duplicate verified quote sources. The visible card is never replaced.
- Existing secular quote and content rules are preserved: server-side `findSecularBySource` matching, and the verbatim-only quotation marks via `isVerbatimSource`. No religious or tradition filtering is added.
- No new payload fields, providers, storage or consent behavior.

## Files that would change

- `src/components/SpiritualFlow.tsx`: show the built-in deck immediately, append AI cards, wrap at the end while the request is running, add the chip, and show the "on the way" line only when consent is "yes".
- `src/lib/faith-deck.ts` (new, small, pure): `mergeFaithDeck(builtIn, ai, { rejected })` handles the skipped-card filter and title/passage dedupe. A helper is needed so the rule can be tested without rendering.
- `src/__tests__/faith-deck.test.ts` (new): merge-rule tests.
- `src/__tests__/faith-speed.test.tsx` (new): flow tests with a mocked server function and mocked consent.
- `src/__tests__/ai-provider-boundary.test.ts`: add the test #12 server check (no existing test covers the server's verified quote matching directly).
- `AGENTS.md` is not edited in this pass.

No changes to `ai-consent.ts`, `adventures.functions.ts`, AI payload fields, retries, providers, timer, Maps, voice, billing, storage or privacy wording.

## Tests

1. Unanswered: the built-in card shows at once and no AI call is made.
2. "no": same as test 1.
3. Dismissed: same as test 1, and consent stays unanswered.
4. "yes": the built-in card shows before the AI request finishes.
5. This pass adds no AI request beyond the current mocked baseline, and wrapping from the last built-in card back to card 1 while AI is in flight triggers no new AI request.
6. The AI reply arrives while the person is on card 1: same card, same position.
7. The person moves ahead before the AI reply: the position stays the same after the append.
8. A choice changes mid-request: old AI cards are never added.
9. AI turned off, Delete Everything, or leaving the screen mid-request: nothing is added and nothing is saved.
10. AI error, timeout or empty reply: built-in cards stay usable with no blocking error.
11. Matching titles or passages are not added twice.
12. Server function test (mocked provider): an AI card whose quote is outside the selected tradition's verified list comes back without that quote. This checks the existing server protection, with no new client filtering.
13. Existing verified-quote tests still pass. Any test expecting AI cards to borrow built-in verses is updated on purpose, because this pass removes verse backfill to avoid duplicate passages. None was found in the current tests.
14. The full existing suite passes, including consent, privacy, wipe, Maps and Speed Pass 1.
15. The timer still receives only "Spiritual practice" and the minutes, never card text.
16. The append doesn't move focus, and the focused element stays the same after it.
17. The last built-in card wraps while a request is running and doesn't cancel the request.
18. Built-in card IDs and order stay the same across re-renders, consent changes and skips.
19. Appended AI cards are not recomputed after `profile.rejected` changes, and the visible card ID stays the same.
20. After AI results append, and before any user skip/reject action, timers are advanced past any old persistence delay. The AI response/deck has not been written to localStorage, sessionStorage or `nsh.query-cache`. This test does not prohibit the existing `profile.rejected` behavior after an explicit user skip.
21. The "on the way" line shows only while consent is "yes" and the request is pending. It disappears on success, error, empty reply, abort, consent change and unmount.
22. Secular path: tests 1–11, 16–21 are repeated for "Spiritual, not religious". This covers the built-in card showing at once, no AI call without "yes", no added requests, a stable card and position on append, mid-request changes and wipe, error and empty fallbacks, dedupe, focus, frozen decks, no persistence, and the "on the way" line.
23. Secular path: an AI line outside the verified secular list comes back without that quote (server function test), and summaries are still never shown in quotation marks.
24. Secular path: no religious/tradition filtering is applied to secular AI ideas.

## Measurement

- Playwright on a phone-size screen using a production build: time from the final Faith tap to the first card visible (target under 1 s), recorded for "yes" and for unanswered consent. The AI response is mocked and delayed by intercepting the request; Playwright never calls the real provider.
- AI completion time is recorded separately from the AI service logs. It no longer blocks the first card.

## Why consent and privacy are not weakened

- The AI request still runs only inside `withAiConsent()`, at the same moment as today (after the need is picked). Nothing starts earlier or on mount, and no new data is sent.
- Built-in cards use only data already on the phone, so nothing leaves the device for people who haven't said yes.
- Late-reply dropping, epoch checks, Delete Everything order and zero saved AI results are untouched. AI results are not automatically persisted because they arrive or are appended, and the appended deck stays in screen memory only. An explicitly skipped card's title may still be stored locally in `profile.rejected`, as today. This pass adds no new persistence.
