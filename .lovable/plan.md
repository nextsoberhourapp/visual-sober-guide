# Google Maps privacy / caching cleanup: implementation plan

Plan only. Nothing is edited until you approve.

## A. Files to edit
1. `src/lib/spots.ts`: ID-only saved spots, plus a one-time migration.
2. `src/lib/nearby.functions.ts`: new `getPlaceDetails` server function that looks up a place by its Place ID.
3. `src/routes/nearby.tsx`: save the ID only; refetch saved spots for display; store place IDs for TRY THIS / NOT THIS; add the notice line.
4. `src/lib/query-persist.ts`: stop saving Maps results to phone storage.
5. `src/components/MapsLocationNotice.tsx` (new): the one shared notice line.
6. `src/routes/animals.tsx`, `src/routes/confidence.tsx`: show the notice before the location button.
7. `src/routes/blueprint.tsx`: no silent location; an explicit "Show places near me" button with the notice; spoken text built by a pure helper.
8. `src/lib/plan-text.ts` (new): `buildPlanText()`, a pure function with no place inputs.
9. Tests (new): `src/__tests__/spots.test.ts`, `src/__tests__/maps-cache.test.ts`, `src/__tests__/maps-notice.test.ts`, `src/__tests__/plan-text.test.ts`.

## B. Behavior changes
1. **Saved spots**
   - Storage `nsh.savedSpots` becomes `[{ id }]`. The list is still capped at 40 and stays in its existing order.
   - The saved list fetches fresh details for each place on display, through `getPlaceDetails`. It uses the existing Maps connection and returns only the fields the card shows: displayName, formattedAddress, nationalPhoneNumber, googleMapsUri, websiteUri, primaryTypeDisplayName, photos (first photo turned into a link at view time).
   - Details live only in the in-memory cache, for 10 minutes. They are never written back to phone storage.
   - Lookups run in small batches, at most 3 at a time.
   - If Google can't find a place (not found or error), the card shows "This place isn't available right now". The Remove button still works.
   - The save heart on result cards works as before, but saves only `{ id }`.
2. **TRY THIS / NOT THIS on Find Nearby**
   - Save `place:<placeId>` instead of the place name. Hiding a place in the current session keeps using the in-memory hidden list.
   - All other screens (Pick, Moment, Animals, Game Plan) are unchanged.
3. **Query cache:** remove `"nearby"` and `"confidence-nearby"` from `PERSISTED_KEYS`. The new details key `"place-details"` is never added.
   - In-memory timing is unchanged: 10 min fresh, and 60 min (5 min for confidence-nearby) before it is dropped.
   - All other saved results (adventures, moment, faith, animals AI, game-plan, blueprint-plan, confidence-challenge/help) still survive a reload.
4. **Location notice:** a shared line reading exactly "Your exact location and the search go through our server to Google Maps." It appears right above the location button, before any location request, on:
   - Find Nearby (including Meetings mode)
   - Animals
   - Confidence
   - Blueprint
5. **Blueprint**
   - Remove the code that silently uses an already-granted location.
   - After a time window is picked, show the notice and a "Show places near me" button. Location is requested and Maps is searched only after that tap.
   - If the user declines, the rest of the plan works as today: no places shown, no error.
6. **Listen guard:** Blueprint's spoken text comes from `buildPlanText({ windowLabel, ideas, drink, person })`. That helper's type has no place fields. The words spoken stay exactly as today.

7. **Place ID check in `getPlaceDetails`:** the ID must be a non-empty string of at most 512 characters. There is no format pattern. It is placed in the request with `encodeURIComponent`. Google decides whether an ID is valid, expired or unknown, and any not-found or error answer becomes the unavailable state.
8. **Google attribution** (no embedded map is added)
   - New `src/components/GoogleAttribution.tsx` shows Google's required attribution, following Google's Places attribution guidelines: the official Google Maps attribution, not custom styling.
   - It is shown once on each list of Places content: Find Nearby (including Meetings), Animals places, Confidence places, Blueprint places and the refreshed saved spots.
   - **Photos:** keep `photos` in both field masks, since each photo carries `authorAttributions` (displayName, uri). `findNearby` and `getPlaceDetails` return the first photo's attributions alongside the photo link. Each place photo shows a small author credit linking to the author's `uri`, as Google requires. Attribution data is held in memory only, like the other details.
   - Files added to section A: `src/components/GoogleAttribution.tsx` (with a small `PhotoAttribution` helper) and `src/__tests__/maps-attribution.test.ts`. `NearbyPlace` in `nearby.functions.ts` gains `photoAttributions`.

## C. Migration strategy
- **Saved spots:** the first `loadSavedSpots()` after the update reads the old objects. Each entry with a string `id` is kept as `{ id }`, other fields are dropped, and the list is written straight back. Entries that don't match are skipped and nothing crashes. This runs on every load and does nothing once the data is already ID-only. No user action is needed and the list is kept.
- **Old place names in liked/rejected:** converted, never deleted. This runs in the same one-time step, before the saved spots are cut down to IDs only:
  1. From the old saved-spot objects, build a temporary map of each exact `name` to the set of Place IDs that carry that name. It is kept in memory and discarded after the step.
  2. A `profile.liked` or `profile.rejected` entry that **exactly** matches one name (same characters, case-sensitive, no trimming) whose set holds **exactly one** Place ID is replaced in place with `place:<placeId>`. It stays in the same list (liked stays liked, rejected stays rejected) and keeps its position. Duplicates are removed only after conversion.
  3. If a name maps to more than one different Place ID, it is ambiguous and the entry is left unchanged.
  4. Entries with no match are left unchanged. There is no fuzzy matching.
  5. Only `liked` and `rejected` are touched. Every other profile field is saved back exactly as it was.
  6. Once storage is already ID-only, the name map is empty and the step does nothing, so it is safe to run again.
  - From now on, Find Nearby stores only `place:<placeId>`, never the Google place name.
  - Unmatched old names stay only on the phone. They are never sent to AI (verified earlier) and are removed by Delete Everything.

## D. Tests
1. `spots.test.ts`
   - Old full objects become `[{id}]` in storage, with order and count kept.
   - Bad or missing entries are skipped.
   - Running it again is harmless.
   - Toggle and remove keep the ID-only shape.
   - Refreshed details are never written to `nsh.savedSpots`: a test reads storage after details are loaded.
1b. Liked/rejected migration (in `spots.test.ts`)
   - An exact name with one Place ID becomes `place:<id>`, in the same list (liked or rejected) and the same position.
   - An entry with no match is left unchanged.
   - A name shared by two different Place IDs is left unchanged.
   - Other profile fields are deep-equal before and after.
   - A future Find Nearby TRY THIS / NOT THIS stores `place:<id>`, never the name.
2. `getPlaceDetails`, with a mocked gateway (in `spots.test.ts` or a new `place-details.test.ts`)
   - Correct URL with the ID safely encoded, and the small field mask.
   - Normal Place ID strings are accepted. No format pattern is checked.
   - Empty, non-string and oversized (over 512 characters) values are rejected before any request is made.
   - Unknown or obsolete IDs (Google returns not found, invalid argument, or another error) return `{ status: "unavailable" }`.
   - Not found or other errors return `{ status: "unavailable" }`.
3. `maps-cache.test.ts`
   - `shouldPersistQuery` returns false for `"nearby"`, `"confidence-nearby"` and `"place-details"`.
   - It still returns true for each of the other existing keys.
   - It still returns false for queries that haven't succeeded.
4. `maps-notice.test.ts`
   - Renders `MapsLocationNotice` and checks the exact sentence.
   - The project has no browser-style test setup and packages can't be added, so placement on each screen is checked by reading the source. The test checks that each of the 5 screens uses the notice, that it appears before the location call, and that Blueprint has no `permissions.query` geolocation shortcut.
5. `plan-text.test.ts`
   - The output contains no fake place name, address, phone, website, Maps link, type, hours or photo value, even when such values sit in the Blueprint page code nearby.
   - The helper's input type has no place fields, so adding one breaks the type check.
   - The current wording is kept for a sample input.
5b. `maps-attribution.test.ts`
   - `findNearby` and `getPlaceDetails`, with a mocked gateway, return each photo's `authorAttributions` (name and link) unchanged.
   - Both field masks include `photos` (which carries `authorAttributions`).
   - `GoogleAttribution` renders Google's attribution, and `PhotoAttribution` renders the author name and link.
   - A source check confirms every screen that shows Places content (Find Nearby/Meetings, Animals, Confidence, Blueprint, saved spots) uses `GoogleAttribution`.
6. Existing tests (54+/72) are run again, plus a type check and lint on the changed files.

## E. Risks and edge cases
- Each displayed saved spot now costs a Places details lookup. This is bounded by the 40-spot cap, 3-at-a-time batching and the 10-minute in-memory cache. Paid Maps usage rises slightly.
- Without a connection, or when offline, saved spots show the unavailable state with Remove.
- Photo links are fetched fresh and may expire. If a photo fails to load, the card falls back to the existing gradient.
- Blueprint users who used to see places automatically now need one tap.
- Source-reading notice tests are weaker than real screen tests. That limit is noted.
- The Maps Terms reading (place ID may be kept indefinitely) is still owner/legal to confirm.

## F. Untouched
Billing, AI payloads and AI behavior, timer records and the 30-day cleanup, the database, Play Console, packages, the Android build, the privacy pages, the Terms, the Maps search terms, and normal Listen behavior all stay untouched. Nothing is published.

## Follow-up after the code change (not part of this pass)
- Privacy Policy: say that saved spots keep only Google place IDs on the phone, and add the Google-as-independent-controller wording and link.
- Data Safety: no change from saved spots, since they stay on the phone. Precise location stays a CANDIDATE.
