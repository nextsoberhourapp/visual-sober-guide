# URGENT: I NEED HELP NOW gets stuck on "Finding something for right now…" (PLAN ONLY)

Git HEAD recorded: 4e5351c. No app files changed. The /moment photo-speed fix is on hold, as you asked. Its measurements are kept at the bottom of this plan for later.

## Root cause (reproduced)
With AI OFF, the results screen gets its ideas only from the built-in list. That list drops every idea the person has ever skipped. Once every idea that fits the chosen time has been skipped, the list is empty. The screen then shows "Finding something for right now…" with no card and no button, and it stays that way.

Evidence:
- Code (MomentResult.tsx): no cards and no AI loading → the plain line "Finding something for right now…", with no buttons.
- Code: AI OFF → `withAiConsent` returns no AI ideas right away, so only built-in ideas are left.
- Code: `rankedFor` drops every ID in `profile.rejected`, retired ideas, and active-only ideas when the body setting is "seated". `fitsBuiltIn` drops ideas longer than the chosen minutes.
- Code: `markRejected` adds an idea on every SOMETHING DIFFERENT / NOT THIS tap. Nothing ever removes them, apart from the single "un-skip" path in profile.ts.
- Code: when SOMETHING DIFFERENT reaches the end of the list, it starts a new batch. With AI OFF, a new batch brings no new ideas, so each tap moves closer to empty.
- Reproduced in Preview: AI OFF, every built-in idea marked as skipped, 15 min → Home alone → Mild → No → Boredom → Keep me distracted. The screen showed only "Read the disclaimer" and "Finding something for right now…". There was no card, no START THIS and no way forward except the back button. With a fresh profile and the same answers, the card showed normally ("Walk at halftime" at about 0.5 s).
- Not verified: the Samsung tester's actual saved skip list. That would need a check on their phone: Settings → site data, or a short debug readout (not planned).

## How fast the list can run out (live built-in ideas: 120)
| Minutes | Ideas that fit | Fit when "seated" |
|---|---|---|
| 5 | 19 | 19 |
| 15 | 54 | 52 |
| 30 | 81 | 78 |
| 60 | 120 | 115 |

At 15 minutes, about 52–54 skips empty the list for good. At 5 minutes, it takes only 19. Skips from other screens count too, because they share the same list.

## Other screens with the same pattern
- Find me something to do (/pick): uses the same skip list. When it's empty, it shows "Pick a different kind of thing for this hour." with no button under it. Its time and category controls may still be on screen; not verified when the list is empty.
- Game day plan: filters AI ideas by the skip list. Its empty state isn't verified yet; it will be checked during the build.
- Other screens that use rankedFor (companion, confidence, blueprint, animals, nearby): checked by reading the code only.

## Fix options (separate, pick any)
1. DEFAULT, smallest and safest: a steady fallback that never runs out. When the deck is empty and AI isn't loading, replace the dead line with a short "You've skipped a lot of ideas" card offering:
   - Breathe for 2 minutes (the existing breathing screen)
   - Call or text someone (the existing Support page)
   - 988 (the existing tel:988 link, unchanged)
   - Change the time (back to the minutes choice)
   Skipped ideas stay skipped. No saved data is touched. Files: MomentResult.tsx, plus the same empty state in pick.tsx.
2. Ask before bringing skipped ideas back: add a button to the same card, "Show ideas I skipped before". It shows skipped ideas for this visit only and does not erase the saved skip list. Files: MomentResult.tsx, pick.tsx.
3. NEEDS YOUR APPROVAL (it changes stored behavior): make skips expire, for example after 30 days, or cap the list. Not part of the default fix.

Nothing else changes: 988 and all crisis contacts, the questions and answers, AI consent, the Spiritual flow, START THIS / FIND A PLACE / FIND A VIEW / SOMETHING DIFFERENT / SURPRISE ME, car and scenic safety guards, existing data.

## Regression tests (new src/__tests__/moment-empty.test.tsx)
- AI OFF, fresh profile: a card and START THIS appear.
- AI fails (error result): built-in card still appears.
- First-time user (no consent answer yet): built-in card appears; consent rules unchanged.
- Returning user with some skips: the skipped ideas aren't shown, and others are.
- Every fitting idea skipped (5 and 15 min): the steady fallback shows breathing, Support, 988 and change-time; nothing gets stuck; the skip list is unchanged afterwards.
- Same exhausted case on /pick.
- Plus the full existing suite and type check, and phone/website Light/Dark screenshots of the fallback card.

## Self-check
Root cause: High (reproduced in Preview). Real Samsung cause: Medium-High. It matches the tester's symptoms, but their saved skip list hasn't been seen.

---
## On hold: /moment photo-speed measurements (Preview, emulated, one run each)
Phone 412x915, slowed network (150 ms delay, 9/1.5 Mbps), CPU 4x slower.
| Case | Title + START THIS | Photo | AI answer | Card swaps by itself |
|---|---|---|---|---|
| AI OFF 1st | 528 ms | 881 ms | — | No |
| AI OFF 2nd | 495 ms | 495 ms | — | No |
| AI ON 1st | 588 ms | 765 ms | ~8,990 ms | Yes, at ~9.07 s ("Walk at halftime" → "Brew cold brew coffee") |
| AI ON 2nd | 466 ms | 466 ms | none in 15 s (unexplained) | No |
First photo: halftime-lap.jpg, 114 KB, lazy loading, normal priority, downloaded once. The title and button never waited for the photo. Not verified: real Samsung, the live site, repeat runs.
