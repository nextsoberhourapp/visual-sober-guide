# Release 3: I NEED HELP NOW empty state, final plan (PLAN ONLY)

Git HEAD recorded: 22eedf1. Scope: the I NEED HELP NOW results screen only. "Find me something to do", skip expiry, AI consent, billing and the Android location branch are not touched.

## Root cause (reproduced earlier in Preview)
With AI OFF, the screen shows only built-in ideas, and every idea the person ever skipped is removed. When every idea that fits the chosen time has been skipped, the screen shows only "Finding something for right now…", with no button. At 15 minutes that happens after 52–54 skips, and at 5 minutes after 19.

## What people will see
When there is no idea to show, a card appears right away. This happens whether AI is off, still loading, or has failed.

Exact wording:
- Heading: "Let's try another way."
- Line under it: "No activity ideas fit right now. You still have options."
- Button 1: "Start a breathing timer · {N} min" (N = the chosen minutes). Breathing choice (b): it opens the existing timer as /hour with your chosen minutes and the activity "Box breathing", the same way START THIS opens it. No new page.
- Button 2: "Talk to someone". It opens the existing Support page.
- Button 3: "Call 988". It uses the existing tel:988 link, unchanged.
- Button 4: "Change time". It goes back to the minutes question. Your other answers stay as they are.
- Button 5 (Option 2): "Show ideas I skipped before".
- While AI is still loading, the small "Building your adventure" label also shows on the card.

If AI ideas arrive later, the fallback card is replaced by the first AI idea, the same way a card appears today. Skipped ideas stay hidden. If the person has already opened something, nothing interrupts them.

## "Show ideas I skipped before" (only when tapped)
- This visit only, and only after the tap. Skipped ideas never come back on their own.
- The saved skip list is never changed or erased. Leaving the screen ends it.
- The usual rules still apply: the time limit, seated and mobility rules, retired ideas, and the car and scenic safety guards (FIND A PLACE / FIND A VIEW).
- Protected from late AI: once "Show ideas I skipped before" is tapped, a late AI answer is NOT placed in front of the idea being read. In that mode the deck is built from built-in ideas only, so the card stays put. This is a small change inside the deck builder in MomentResult.tsx, not a broader reorder. If it turns out to need more than that, I stop and report.
- If even that leaves nothing, for example at 5 minutes, the same fallback card shows without this button.

## Files
- src/components/MomentResult.tsx: the fallback card, the button that brings skipped ideas back for this visit, and one optional "change time" prop.
- src/routes/moment.tsx: one line, `onChangeTime={() => setStep(0)}` (approved).
- src/__tests__/moment-empty.test.tsx (new).

## Regression tests
1. AI OFF, every fitting idea skipped: the fallback shows with all five buttons, and "Finding something for right now…" never appears alone.
2. AI loading slowly (the request hangs): the fallback shows right away, then the AI idea replaces it when it arrives.
3. AI fails: the fallback shows.
4. Returning user whose saved skip list is exhausted: the fallback shows.
5. Repeated SOMETHING DIFFERENT taps until nothing is left: the screen ends on the fallback, not on an empty screen.
6. "Show ideas I skipped before": skipped ideas appear, and the saved profile (skip list) is exactly the same before and after.
7. Seated user: active-only ideas stay hidden even after "Show ideas I skipped before".
8. 5-minute and 15-minute limits still apply after bringing skipped ideas back.
8b. Late AI answer after "Show ideas I skipped before": the visible card does not change.
9. Car and scenic guards still show FIND A PLACE / FIND A VIEW on brought-back ideas.
10. Buttons: breathing opens /hour with the minutes and "Box breathing"; Support opens /support; 988 is tel:988; Change time returns to the minutes question.
11. Unchanged: the 988 and crisis chips, consent (no AI request without consent), the Spiritual flow, START THIS. Plus the full existing test suite and a type check.

## Screenshot plan
Phone 412x915 and website 1280x800, each in Light and Dark:
- the fallback card
- after tapping "Show ideas I skipped before"
- after "Change time", back at the minutes question
- the breathing timer opened from the card
In Preview only.

## Self-check
- Fix correctness: High.
- That it matches the Samsung failure: Medium-High. The tester's saved skip list hasn't been seen.
- Report will include start/end commits, exact files, test totals, screenshots, unresolved risks. Preview only: no publish, merge or Android build.
