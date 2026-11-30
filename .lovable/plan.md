# Batch F2 — Move "Me" from Home to You (PLAN ONLY)

## 1. Recap
- Home is for taking action, so the "Me" section (My hours won, My profile, Sober flex, Real sober stories) moves off Home.
- You gets My hours won and Real sober stories at the top, and shows the user's real hour total instead of the fixed "20 hours".
- Fixed example photos get the honest heading "Ideas for your next hour". Real progress wording stays the same.
- No changes to web addresses, saved data, Plus/billing, crisis row, I NEED HELP NOW, /pick, Nearby or the bottom bar. No made-up numbers.
- Preview only: no publishing, merging or Android build.

## 2. Planning from
HEAD 933bd5b ("Save end-of-day notes"). This matches the live commit you named. VERIFIED.

## 3. Files and changes
- `src/routes/index.tsx`: delete the Zone 5 "Me" block (lines ~276–285) and any imports only it used (`progress`, `flexImg`, `story`/`myselfImg` if they are unused elsewhere, plus `Clock`/`User` icons if unused).
- `src/routes/profile.tsx`:
  - Directly under the name/photo row, add `PhotoCard to="/progress"` with the title "My hours won" and the caption "Your hours and Sober flex". Then add `ListCard to="/stories"` with the title "Real sober stories" and the caption "Real people, one honest line".
  - Line 172: replace "20 hours protected" with `{totals.hours} hours protected`, using `loadWins()` + `winTotals()` loaded in a `useEffect`, the same way as /progress. With zero wins, the line is not shown. It gets the same blur as the name when details are hidden.
  - Remove the "Show me more of" section (lines ~361–369) and its now-unused imports.
- `src/routes/progress.tsx`: rename the heading "Hours you got through" to "Ideas for your next hour". Move the button group so it sits directly above that heading and its tiles. The buttons stay unchanged.
- `src/routes/flex.tsx`: load the real total. Line 51 becomes `{hours} hours protected`, hidden when there are zero wins. The share text becomes `${hours} hours protected, one hour at a time.`, or "Protecting one hour at a time." with zero wins. It says "protected", not "sober", so it never claims continuous sobriety. Rename "Recent wins" to "Ideas for your next hour". The back button to /progress stays.
- `src/lib/guide.functions.ts`: line 7, remove "Sober flex" from the Home list. Lines 16–17: say they are reached through You → My hours won → Show my flex, and You → Real sober stories.
- Tests: new `src/__tests__/me-to-you.test.tsx`, and update any existing Home test that expects the Me links.

## 4. Unchanged
Every other Home section and its order, routes/URLs, storage keys, the database, Plus/Go Plus, the crisis row, I NEED HELP NOW, /pick and its fallback card, Find Nearby, the bottom bar, the /progress week total, total hours and chart, and every other screen.

## 5. Tests
- Home has no Me section, and every other section is present in the same order.
- You shows My hours won (→ /progress, caption "Your hours and Sober flex") first under the header, with Real sober stories (→ /stories) directly below.
- "Show me more of" is gone. /gameday, /faith, /mocktails and /confidence are in Home Explore, and /blueprint is "Before I go in" on Home.
- /progress, /flex and /stories each have at least one in-app link, and /flex is linked from /progress.
- On /progress, "Show my flex" comes before "Ideas for your next hour".
- No screen contains a fixed "20 hours". With zero wins, the flex share text has no number.
- The /progress real wording is unchanged.
- Go Plus logic is unchanged, and Delete Everything still clears data.
- The full suite and the type check pass, including the existing /pick, crisis and I NEED HELP NOW tests.

- Totals accuracy (one test per case, using real `winTotals()`): zero wins → no number on You or /flex; one 15-min win → "0.3 hours protected" (rounded to 0.1, the same as /progress); 15 + 30 min → 0.8; three 60-min wins → 3. You, /flex and /progress all show the same number.
- No screen or share text pairs a number with "sober" (for example "20 hours sober"). Totals are labelled only as hours protected.

## 6. Phone check
Screenshots at 412×915, Light and Dark, of Home, You and My hours won, with zero wins and with a few saved wins.

## 7. Risks / questions
- VERIFIED: all 5 "Show me more of" destinations are still on Home (index.tsx lines 207 and 257–260).
- VERIFIED: Home's "My profile" tile goes away. You stays reachable from the bottom bar (ASSUMPTION: the bottom bar has a You tab. I will confirm before building).
- VERIFIED: the zero-wins check uses the same `loadWins()`/`winTotals()` as /progress, so the numbers match.
- VERIFIED: the /progress "Share this hour" text is `${totals.hours} hours sober, one hour at a time.` That claims sobriety and shows "0" with zero wins. OPEN QUESTION: should it get the same "protected" / no-number wording as /flex? The default is yes, since it is the same claim. The button itself stays unchanged.
- ASSUMPTION: a win's minutes are the timer length the person chose when finishing an hour. That counts protected time, not verified sobriety, which is why the wording is "protected".
- OPEN QUESTION: on You, should the real total blur along with the name when "Hide my details" is on? The default is yes.
- ASSUMPTION: "My hours won" on You uses the existing Home photo (progress-home.jpg), and "Real sober stories" uses the existing story image. No new images.

## Final decisions (MOE)
- The /progress share text matches /flex: "{hours} hours protected, one hour at a time." With zero wins it reads "Protecting one hour at a time." The button stays unchanged.
- The real total on You blurs when "Hide my details" is on.
- The bottom bar has a You tab that opens /profile (VERIFIED by MOE).
- The Map icon stays in profile.tsx because My saved plans uses it.
- Reuse existing images only. All three screens use the same winTotals() formatting.
- Report: the new commit, the files changed, acceptance and regression tests, the full suite and the type check, with pre-existing failures listed separately. Include 412×915 Light/Dark screenshots of Home, You and My hours won, with zero wins and with recorded wins, plus the four-point review (accuracy, evidence, safety, consistency). Then stop.
