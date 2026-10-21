# Built-in activity library: findings and next step

## Findings (current code)

### 1. Where the built-in ideas live
- **Shared pool:** `src/lib/activity-images.ts` has about 51 `Suggestion` items, each tagged with category, minutes, energy, social, cost and mobility. `rankedFor(profile, k)` ranks them. Pick, Blueprint and the Moment result all fall back to this pool:
  - `pick.tsx` uses `rankedFor` plus `fitsBuiltIn` for minutes.
  - `blueprint.tsx` shows the top 2 of `rankedFor`.
  - `MomentResult.tsx` uses its own `fallback`, also built on the shared pool.
- **Animals:** its own lists in `animals.tsx`: home ideas plus 5 `outIdeas`, about 10 in total. Their IDs are registered in `builtin-ids.ts`.
- **Game Plan:** `fallbackPlays` in `game-plan.tsx`, 8 items. These are used only when AI returns nothing.
- **Dating & Confidence:** no real built-in idea deck. The page has goals and help choices, plus 3 static picture tiles (rooftop, coffee tasting, sunset walk).
- **Faith & Quiet:** `faith-fallbacks.ts` (about 60 entries) and `secular-fallbacks.ts` (about 48). On top of these are verified passages in `scriptures.ts` and `secular-quotes.ts`. This is the richest non-AI area.
- **Others:** `drinks.ts` (18 drinks plus a base, fresh and finish builder), `stories.ts`, and short fixed lists in `gameday`, `leave` and `flex`.

### 2. Shared or per-feature
Mixed. There's one shared tagged pool for Pick, Blueprint and Moment, and per-feature lists for Animals, Game Plan, Faith and Drinks. Confidence has almost no built-in ideas.

### 3. Approximate counts
- Shared pool: about 51
- Faith: about 60 religious and about 48 secular
- Drinks: 18
- Animals: about 10
- Game Plan: 8
- Confidence: about 3 tiles, no deck

### 4. Safe to add more?
Yes. Built-in ideas are local constants. They don't touch consent, AI payloads, storage or Maps.
- **Rule 1:** every new item needs a stable `id`. Animals and Game Plan items must also be added to `builtin-ids.ts`, otherwise the places-v1 cleanup could treat a saved item as free text.
- **Rule 2:** no item text may go into an AI request. Today only choice values are sent, so this already holds.
- **Watch item: photos.** Each new item needs a fitting photo through `activity-photo.ts`, which has existing faith-priority tests.
- **Watch item: size.** About 500 small items is roughly 30 to 50 KB raw. It's best kept in a module that only the screens using it load, so the home screen isn't affected.

### 5. Recommended shape for a larger library
- One data module, `src/lib/library/`, that reuses the existing `Suggestion` type and adds a few optional tags:
  - `place`: home, out or car
  - `indoor` (true or false)
  - `faith`: secular, faith or any
  - `scenario`: game day, after work, party exit, and so on
  - `firstStep`
- Split it by category (move, outside, quiet, creative, social, faith, game day, animals, dating), using static imports per screen.
- One shared ranker (an extension of `rankedFor`) filters by fixed `timeOptions`, energy, body, budget, social and mobility, and leaves out rejected IDs.
- Animals, Game Plan and Confidence would then use the shared ranker with a category filter instead of their own lists.
- AI stays optional and unchanged. When AI is on, its ideas are still added after the built-in ones, as Faith does today.

## Smallest next step (proposed, not built)
1. Grow the shared pool from about 51 to about 120 items. Fill the thinnest spots first:
   - 5 and 10 minute ideas
   - seated or low-energy ideas
   - free ideas at home
   - ideas with people for evenings
2. Give Dating & Confidence a built-in deck of about 15 sober date and confidence ideas, in its own small list with stable IDs.
3. Grow Game Plan from 8 plays to about 20, and Animals from about 10 to about 20, with IDs added to `builtin-ids.ts`.
4. Tests:
   - every ID is unique
   - every item's minutes value is one of the fixed time options
   - every time option returns at least 3 ideas for the default profile and for seated, low-energy profiles
   - Animals and Game Plan IDs are in `builtin-ids.ts`
   - the AI request payload is unchanged
   - each new item gets a non-drink photo, unless it's a drink idea

**Files for that step:** `src/lib/activity-images.ts`, `src/routes/confidence.tsx` (or a new `src/lib/confidence-ideas.ts`), `src/routes/game-plan.tsx`, `src/routes/animals.tsx`, `src/lib/builtin-ids.ts`, and a new `src/__tests__/library.test.ts`.

**Not touched:** AI consent, AI payloads, AI providers, Maps, billing, voice, storage keys and design.

## Storage and ID rules
- **Required now:** every new item gets a stable unique ID. Add the new Animals and Game Plan IDs to `builtin-ids.ts`, and check the 3 Game Plan plays that aren't listed there today. Add a test that every built-in ID is unique and registered.
- **Separate later pass (not in this step):**
  - Faith skips are saved by title in `SpiritualFlow.tsx`; move them to IDs.
  - The timer sends the activity title to the server's `message_events.activity`, which is deleted after 30 days; replace the title with an ID or a category.

## Open question
Should I write the new idea wording myself, in the app's short, action-first voice, or do you want to supply or approve the list first?
