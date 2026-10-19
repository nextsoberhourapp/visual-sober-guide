# Animals: link outside ideas to "Animal places near you"

## What the person will see
- An Animals idea that means going out (dog park, cat café, shelter, pet store, trail, or an AI idea marked "out") gets one short button under its card: **FIND ONE NEAR ME** (map-pin icon, same quiet button style as the others).
- Ideas at home (brush, trick, photos, draw, videos, AI "home" ideas) show no location button.
- Tapping it never asks for location by itself. It scrolls down to "Animal places near you" and focuses that section. The section is set to search for that idea (for example "dog park").
  - Location not shared yet: they see the same location notice and tap USE MY LOCATION themselves, and the search uses the chosen place type.
  - Location already shared this visit: the list updates to that place type right away.
  - Location was turned down: they see the existing "Location is off" note.
- TRY THIS, SOMETHING DIFFERENT, SURPRISE ME, CHANGE TIME and BACK work as they do now. Going out is never forced.
- After a search for one idea, "Show me another" returns to the normal rotation and moves to the next place type.
- "Show me another" up there goes back to the normal rotation of place types.

## Which place type is searched (fixed list only)
Built-in ideas map to fixed searches:
- Hit the dog park → "dog park"
- Cat café stop → "cat cafe"
- Visit a shelter → "animal shelter"
- Wander a pet store → "pet store"
- Trail walk, leash on → "dog friendly park" (the next tap can pick "nature trail")

For AI "out" ideas, a small local helper checks the idea title for known words and picks a search only from the existing approved animal search list. Examples: dog park → "dog park", café/cafe + cat → "cat cafe", shelter/rescue → "animal shelter", pet store/shop → "pet store", trail/hike/walk → "nature trail", aquarium → "aquarium", zoo → "zoo", farm/sanctuary → "farm animal sanctuary", horse/stable → "horse stable", bird → "bird sanctuary". With no match, it uses the first type from today's normal rotation for their pet/vibe. AI text is never sent to Maps as a search.

## Unchanged
Location only after their own tap, notice shown before USE MY LOCATION, no saving of place results, saved spots keep only the place ID, Google credits, Maps content never read aloud, photo reference stays on the server. No new packages. Maps speed, AI disclosure wording, Stories, Flex and Light/Dark mode are untouched.

## Technical details
- `src/lib/animals.ts`: add `where: "home" | "out"` handling helpers:
  - `ANIMAL_PLACE_QUERIES`: an allowlist of every term `nearbyQueries` can return, used only to check results. `nearbyQueries` keeps its pet/vibe lists, order and choices exactly as they are.
  - `BUILTIN_DESTINATION_QUERY` (the five built-in out IDs → query)
  - `destinationQueryFor(card, prefs)` returns `null` for home and otherwise a value always in `ANIMAL_PLACE_QUERIES`. Raw AI text is never returned.
- `src/components/AnimalDestinationAction.tsx` (new): renders FIND ONE NEAR ME only when `where === "out"`. It receives `onFind`.
- `src/routes/animals.tsx`:
  - Add `where` to `Card`: home ideas are "home", out ideas "out", AI ideas use `a.where`.
  - Add `destQuery` state: `query = destQuery ?? rotation`. "Show me another" runs `setDestQuery(null)` and `setPlaceSeed((s) => s + 1)`, so the next normal place type appears.
  - Wrap the whole "Animal places near you" area (title, notice, USE MY LOCATION, results) in a dedicated wrapper `<section id="animal-places" tabIndex={-1}>`. The shared `SectionTitle` component and its props stay unchanged.
  - The button sets `destQuery`, then scrolls to and focuses that wrapper. It does not call geolocation.
  - Existing query key, `mapsQueryOptions`, notice and USE MY LOCATION stay the same.
- `src/__tests__/animals-destination.test.tsx` (new, existing Vitest + `renderToStaticMarkup`, no new packages):
  - home card: no button
  - built-in out card: button
  - AI out card: button
  - the five built-in mappings give the expected queries
  - `nearbyQueries` output for each pet/vibe mix matches today's lists exactly
  - every `destinationQueryFor` result is in `ANIMAL_PLACE_QUERIES`
  - a source check that "Show me another" clears `destQuery` and advances `placeSeed`
  - AI titles map only into the approved list, and unknown text falls back without passing raw text
  - a source check that the button handler has no `geolocation` call, while `requestLocation` stays the only geolocation call
  - `MapsLocationNotice` stays before USE MY LOCATION in `animals.tsx`
- Run the full test suite and type check. No publish.

## Files that would change
- `src/lib/animals.ts`
- `src/routes/animals.tsx`
- `src/components/AnimalDestinationAction.tsx` (new)
- `src/__tests__/animals-destination.test.tsx` (new)
