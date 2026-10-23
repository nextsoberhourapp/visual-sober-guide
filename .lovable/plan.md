# Built-in ideas library: preview implementation (Draft 2)

Content comes from the approved Draft 2 in Files (`built-in-ideas-draft_v2.md`), with one correction: q-shower-reset is no longer active-only.

## What changes
- **Shared ideas:** 51 to 118, split across category modules in `src/lib/library/` (quiet, outside, creative, social, move, drink, gameday). They reuse already-imported photos only.
- **Active-only:** o-jog-easy, m-stairs, m-skate, m-swim-out and m-pickup-game. They are hidden only when the profile's body setting is "seated".
- **Dating & Confidence:** a new 15-card built-in deck on the Confidence page, using the existing skip and like pattern. No new storage keys.
- **Game Plan:** 19 built-ins show. gp-props is retired.
- **Animals:** 18 built-ins show. an-bath-groom and an-treat-bake are retired.
- **Rewording (IDs kept):**
  - ginger-mule becomes "Ginger lime fizz".
  - The live-music caption drops its bar mention.
  - The "Rooftop, no bar" tile becomes "Rooftop view".
  - sunset-drive and sunrise-drive are marked destination-first.
- **Retired list** in `src/lib/library/retired.ts`. Retired ideas are filtered before they show.

## Files
- `src/lib/profile.ts`: optional fields on the `Suggestion` type (`firstStep`, `where`, `activeOnly`, `needsDestination`, `status`, `since`, `tags`).
- `src/lib/activity-images.ts`: imports the module data and adds one filter in `rankedFor()` (active-only plus seated, and retired IDs).
- New `src/lib/library/*.ts` files.
- `src/lib/builtin-ids.ts`: builds the ID list from the modules and keeps retired IDs.
- `src/routes/game-plan.tsx` and `src/routes/animals.tsx`: built-in lists move to library modules.
- `src/routes/confidence.tsx`: the built-in deck, and the tile wording.
- Tests: new `src/__tests__/library.test.ts`, with registry updates where existing tests list IDs.

## Tests
- IDs are unique, and retired IDs are never reused.
- Every shipped ID is still present.
- Schema and allowed values are valid.
- Titles are unique.
- No idea is longer than the chosen time.
- Every category has ideas for a seated profile.
- A seated profile never sees an active-only idea.
- Destination items have no drive or travel wording.
- Banned words are checked.
- No social card uses the drink photo.
- Pet handling ideas list their species.
- No new nsh.* keys.
- The full suite runs, including the AI payload and wipe tests.
- Bundle size is measured before and after.

## Stop rule
If AI, payloads, Maps, billing, voice, privacy, timer logging, storage keys, native files, packages or the database would need to change, stop and report. Preview only, nothing is published.
