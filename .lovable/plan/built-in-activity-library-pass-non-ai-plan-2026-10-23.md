# Built-in activity library pass (non-AI) — plan

Planning only. No code, build or publish. AI stays optional and unchanged.

## A) Current-code findings

- **Shared pool:** `src/lib/activity-images.ts` holds 51 `Suggestion` items. Pick, Moment (`MomentResult.tsx`) and Blueprint all use it through `rankedFor()`. Pick and Moment also filter with `fitsBuiltIn()` from `src/lib/scenic.ts`, which already enforces the "minutes never more than the chosen time" rule.
- **Current `Suggestion` fields:** id, title, caption, image, cat, minutes, energy, social, cost, mobility. There is no firstStep, where, indoor/outdoor, tags, needsDestination, status or since yet. Adding these is a code-type change only. Nothing saved on the phone changes, because only IDs are saved in liked/rejected.
- **Game Plan gap: there is no gap.** `game-plan.tsx` `fallbackPlays` has exactly **5** built-ins (gp-order, gp-props, gp-lap, gp-text, gp-hot-takes), and all 5 are in `builtin-ids.ts`. The earlier count of "8" also picked up 3 other `title:` lines (the page head, an AI-mapping line and a type field). Growing it to 20 means adding about 15 items.
- **Animals:** 10 inline cards in `animals.tsx` (5 home, 5 out), all on the registry. The `Card` type has id, title, caption, optional firstStep, image and where.
- **Dating & Confidence:** there is no built-in deck. `confidence.tsx` only has 3 fixed photo tiles ("Rooftop, no bar", "Coffee tasting", "Sunset walk") with no IDs, ranking or skip.
- **Registry:** `builtin-ids.ts` combines suggestion IDs with hard-coded Animals and Game Plan lists. `__root.tsx` loads it lazily after startup for the one-time places cleanup. Because of that, the whole shared pool already downloads after Home loads, off the critical path. Growing the pool makes that background download bigger. It does not add to the first paint.
- **Images:** the pool reuses 17 photos that are already imported. `categoryImages` gives each category a fallback photo. No new imports are needed.
- **Existing items that would fail the new rules (IDs kept, wording or flags only):**
  - `ginger-mule` "Ginger mule, no vodka" mentions alcohol.
  - `live-music` ("not the bar"), `trivia-night` and Confidence "Rooftop, no bar" mention bars.
  - `gp-props` "Run a prop bet sheet" is gambling-adjacent.
  - `sunset-drive` and `sunrise-drive` tell the user to drive straight somewhere, so they need `needsDestination` and the existing scenic destination-first handoff.
  - `museum-hour`, `escape-room`, `arcade-run` and the gym, climbing, kayak and skating items are "out" items that need `needsDestination`.
- **Timer title:** generic built-in titles still reach the server timer record (kept 30 days). This pass leaves that unchanged and keeps new titles generic.

## B) Files expected to change

- `src/lib/profile.ts`: widen the `Suggestion` type with optional new fields. No storage changes.
- `src/lib/activity-images.ts`: keep the ranker and export. The data moves into category modules.
- New `src/lib/library/`: `schema.ts` (enums and validators), `outside.ts`, `quiet.ts`, `creative.ts`, `social.ts`, `move.ts`, `drink.ts`, `gameday.ts`, `confidence.ts`, `gameplan.ts`, `animals.ts`, plus `retired.ts` (a list of retired IDs).
- `src/lib/builtin-ids.ts`: build from the module lists instead of hand-typed arrays.
- `src/routes/game-plan.tsx` and `src/routes/animals.tsx`: import their built-in list instead of keeping it inline.
- `src/routes/confidence.tsx`: add a built-in deck that uses the existing card, skip and mark pattern. This is the only real UI addition.
- Tests: new `src/__tests__/library.test.ts`, plus registry updates in `spots.test.ts`.

**Not touched:** AI files and payloads, consent, Maps, billing, voice, timer and server logging, wipe, Faith, native files, packages and the database.

## C) Blockers and questions

1. **Ranker and selection:** `rankedFor()` and `score()` need no change if the new fields are optional and retired items are filtered out before ranking. That one-line filter is the only selection change. If you'd rather allow no ranker edit at all, retired items would need to sit in a list the ranker never reads (`retired.ts`). I recommend that option, since it needs no ranker edit.
2. **Confidence deck:** adding it means new state on the Confidence page, using the existing `markLiked` and `markRejected` keys (no new keys). Please confirm this counts as in scope.
3. **Existing wording fixes** (ginger mule, bar mentions, prop bets): rewording keeps each ID and its meaning. Do you approve rewording, or should these be retired and replaced?
4. **Home loading:** the background registry download grows by roughly 15–25 KB raw (estimate, measured during the build). Splitting it further would mean changing the registry import in `__root.tsx`. I recommend accepting the larger background download for now and reporting the measured change.

No hard blocker hits the stop rule.

## D) Candidate content plan (counts)

Shared pool, from 51 to about 120 (+69):

| Category | Now | Add | Target |
| --- | --- | --- | --- |
| outside | 8 | 10 | 18 |
| quiet | 6 | 12 | 18 |
| creative | 13 | 10 | 23 |
| social | 13 | 10 | 23 |
| move | 11 | 12 | 23 |
| drink (non-alcoholic only) | 3 | 7 | 10 |
| gameday | 2 | 3 | 5 |
| faith (unchanged) | 3 | 0 | 3 |

Coverage targets for each category:
- at least 3 items at 5–15 minutes
- at least 1 low-energy, seated-friendly item
- at least 1 free item
- at least 1 solo item and 1 with-people item
- most items at home, so that destination-first items stay a minority

Other decks:
- **Dating & Confidence:** 15 new items (5 pre-date steadying, 5 sober date ideas, 5 in-the-moment exits and lines). 18+, nothing explicit.
- **Game Plan:** 5 to 20 (+15) for at the game, watching at home and tailgate.
- **Animals:** 10 to 20 (+10): 5 home with a pet, 3 no pet, 2 out with a destination.

Every item gets an `id` such as `out-porch-sunset`, `since: "2026-10"` and `status: "active"`. Titles stay generic, with no names, brands, places, distances or drive times.

Draft process: write the full list as a review document, not wired in. You approve the wording, then implementation starts. A clinical or content review comes before release.

**Tests:**
- IDs are unique, and no shipped ID is ever removed or reused (snapshot of the shipped ID list).
- The schema and the allowed values in every field are valid.
- Normalized titles are unique.
- A chosen card's minutes never exceed the chosen time.
- Every combination has a non-empty deck.
- `needsDestination` is set for out and car items, and their text never says to drive or go straight there.
- Denylist on all text.
- Every item maps to a non-drink image (except the drink category), with no new imports.
- AI payload and wipe tests stay unchanged and passing.
- No new `nsh.` keys.
- Bundle size measured before and after.
- No tests check which exact cards a seed picks.

## E) Verdict

**READY TO DRAFT CONTENT**, once you answer C1 to C3.

---

# Triggers check (read-only findings, folded into this pass)

## Findings
1. **Stress** goes to the Pick page's quiet ideas. There are 6 built-in ideas, and they use 2 different photos, not one:
   - box-breathe and ride-wave use the breathing photo.
   - movie-night, jazz-record and comedy-special use the art photo.
   - porch-sit is outside, not quiet, so it doesn't appear here.
   - Why so few photos: each built-in idea has one photo picked by hand from the 17 existing ones, and the quiet group only has the breathing and art photos. AI ideas are matched to a photo by keywords, where "calm", "pause" and "quiet" also lead to the breathing photo.
2. **Celebration** (tile goes to the Pick page's social ideas): the tile photo was already replaced in the preview. It now shows people laughing around a birthday cake with candles, with no glasses or drinks. The social idea cards use the board-game photo (people with mugs and a board game, no alcohol), plus the coffee and support photos. None of these shows alcohol.
3. **"Pin them down on time":** no built-in idea, caption or first step anywhere in the app contains "pin", "pin down", "set a time" or anything similar. That card was most likely an AI-written idea, which built-in tests can't control. The closest built-in idea is "Set up a game night — text two people", meaning invite two people and agree on a time.
4. **Trigger tiles and their built-in idea counts:**

| Tile | Where it goes | Built-in ideas |
| --- | --- | --- |
| Stress | quiet ideas | 6 |
| Loneliness | the Support page | not part of the idea pool |
| Crowd | the Game Day page | 2 game-day ideas |
| Celebration | social ideas | 13 |
| Boredom | creative ideas | 13 |
| End of day | outside ideas | 8 |

## Additions to this pass
- **Stress:** add about 12 quiet ideas (already counted in the quiet target of 18). Give them varied existing photos (stretch, outside, art, breathing), set by hand for each item. No new imports.
- **Celebration:** keep the new tile photo. Add 10 social ideas (already counted). They must never use the drink photo. Add a test that social and celebration ideas never show the drink photo.
- **Confusing wording:** a new title test rejects vague verbs ("pin down", "lock in") in built-in text. Every new item needs a concrete first step.
- **Photo variety test:** no quiet, social, creative or outside group may use one photo for more than half of its items.
- No changes to the Triggers page links, AI, privacy, saved data or Maps.

## Question
If you have a screenshot or the exact text of the "pin them down" card, please share it. That way I can confirm it came from AI rather than a built-in idea.
