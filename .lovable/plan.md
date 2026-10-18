# Google Maps privacy / caching cleanup: implementation plan

Plan only. Nothing is edited until you approve.

Status: this plan is already in the preview (not published). One mismatch remains. The current one-time cleanup recognizes only the built-in IDs in the activity-images list, so built-in Animals and Game Plan IDs would be wrongly removed. Section C2 fixes this. Everything else already matches the current code.

## C2. Built-in ID fix (the only code change in this revision)

### Audit of every like/dislike save (current code)
| Where | Call | ID saved | Source |
| --- | --- | --- | --- |
| `src/components/MomentResult.tsx:122` | markRejected(current.id) | AI title, or built-in suggestion ID | AI ideas plus `rankedFor()` from `activity-images` `suggestions` |
| `src/components/MomentResult.tsx:236` | markLiked(current.id) | same | same |
| `src/routes/pick.tsx:180` | markRejected(current.id) | AI title, or built-in suggestion ID | AI ideas plus `rankedFor()` from `activity-images` `suggestions` |
| `src/routes/pick.tsx:351` | markLiked(current.id) | same | same |
| `src/routes/animals.tsx:239` | markRejected(current.id) | AI title, or built-in Animals ID | AI ideas plus `homeIdeas` / `outIdeas` defined in the route: brush-pet, teach-trick, pet-photos, draw-pet, animal-videos, dog-park, cat-cafe, shelter-visit, pet-store, trail-walk |
| `src/routes/animals.tsx:413` | markLiked(current.id) | same | same |
| `src/routes/game-plan.tsx:398` | markLiked(p.id) | AI `id`, or built-in play ID | AI plays plus `fallbackPlays` defined in the route: gp-order, gp-props, gp-lap, gp-text, gp-hot-takes |
| `src/routes/game-plan.tsx:424` | markRejected(p.id) for each shown play | same | same |
| `src/routes/nearby.tsx:370` | markLiked(placeRef(p.id)) | `place:<placeId>` | Google Places result |
| `src/routes/nearby.tsx:381` | markRejected(placeRef(p.id)) | `place:<placeId>` | Google Places result |

There are no other calls; the only other matches are the two definitions in `src/lib/profile.ts`. AI-generated IDs (titles, `ai-…`, `animal-…`, `cc-…`) are not built-in and stay in the "ambiguous free text" group.

### Changes
1. New `src/lib/builtin-ids.ts` exporting `ANIMAL_BUILTIN_IDS`, `GAME_PLAN_BUILTIN_IDS` and `builtinNshIds()`. The function returns one Set: every `activity-images` `suggestions` ID, plus the 10 Animals IDs, plus the 5 Game Plan IDs. It imports only `src/lib/activity-images.ts`, never route files.
2. `src/routes/__root.tsx`: the one-time cleanup uses `builtinNshIds()` instead of only the `suggestions` IDs.
3. The `animals.tsx` and `game-plan.tsx` card lists stay where they are and are not otherwise changed. A test keeps the shared list in step with them (see below).
4. Migration rules are unchanged otherwise: keep `place:<id>`, convert exact unambiguous old Google place names to `place:<id>`, keep every built-in NSH ID, remove only the remaining ambiguous free text, all guarded by `nsh.migrations.places-v1` so it runs only once.

### Tests (added to `src/__tests__/spots.test.ts`)
- Representative built-in IDs survive the migration: one Pick/Moment suggestion ID from `activity-images`, `brush-pet` and `trail-walk` (Animals), and `gp-order` and `gp-hot-takes` (Game Plan).
- `builtinNshIds()` contains all 10 Animals IDs and all 5 Game Plan IDs listed above, plus every `suggestions` ID.
- A source check reads `animals.tsx` and `game-plan.tsx` and confirms every built-in `id: "…"` in their card lists is in the shared set, so a new card can't be missed silently.
- All existing migration tests stay: an old place name becomes `place:<id>`, `place:<id>` is kept, ambiguous text is removed once, other profile fields are unchanged, new likes and dislikes work after the cleanup, and the cleanup never runs again.
- Run the full test suite and the type check.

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
   - The saved list fetches fresh details for each place on display, through `getPlaceDetails`. It uses the existing Maps connection and requests only the fields the card shows: displayName, formattedAddress, nationalPhoneNumber, googleMapsUri, websiteUri, primaryTypeDisplayName, attributions, and photos.name / photos.authorAttributions / photos.googleMapsUri. The first photo is turned into a link on the server.
   - Details are held only while the saved list is on screen (see item 3) and are never written back to phone storage.
   - Lookups run in small batches, at most 3 at a time.
   - If Google can't find a place (not found or error), the card shows "This place isn't available right now". The Remove button still works.
   - The save heart on result cards works as before, but saves only `{ id }`.
2. **TRY THIS / NOT THIS on Find Nearby**
   - Save `place:<placeId>` instead of the place name. Hiding a place in the current session keeps using the in-memory hidden list.
   - All other screens (Pick, Moment, Animals, Game Plan) are unchanged.
3. **No caching or reuse of Places content**
   - Remove `"nearby"` and `"confidence-nearby"` from `PERSISTED_KEYS`. The new `"place-details"` key is never added, so nothing from Maps reaches `nsh.query-cache`.
   - A new shared `mapsQueryOptions` in `src/lib/maps-query.ts` (`staleTime: 0`, `gcTime: 0`, `refetchOnMount: "always"`, `retry: false`) is used by every Maps query: Find Nearby/Meetings, Animals, Confidence, Blueprint and saved-spot details. Data is held only while the active screen is showing it, then dropped. Returning to a screen fetches fresh results. Nothing is reused.
   - Places content is never copied into component state that outlives the screen, except the existing session-only hidden IDs.
   - Non-Maps queries keep their current timing and storage.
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
   - It sits **inside the same card or list container** as the Places content, labelled so the content clearly comes from Google Maps. Surfaces: Find Nearby, Meetings, Animals places, Confidence places, Blueprint places and the refreshed saved spots.
   - **Place-level third-party attributions:** both field masks add `places.attributions` / `attributions`. Google's object is read as `{ provider, providerUri? }`, and each place returns `attributions: {provider, providerUri?}[]`. When the list isn't empty, the card shows "Data: <provider>", linked to `providerUri` when given, inside that place's card.
   - **Photos:** the field masks request:
     - Text Search (`findNearby`): `places.photos.name`, `places.photos.authorAttributions`, `places.photos.googleMapsUri`
     - Place Details (`getPlaceDetails`): `photos.name`, `photos.authorAttributions`, `photos.googleMapsUri`
     - On the server, inside the request, the first photo's `name` (its resource name) is read from Google's response. It is used only to build the Place Photo media request, then discarded.
       - It is never returned to the app on the phone, never logged (error logs keep only the status code), never cached and never stored: not in the stored query cache, phone storage, component state or any other cache.
       - The app receives only `{ photoUri, authorAttributions: {displayName, uri?, photoUri?}[], googleMapsUri }`.
     - `authorAttributions` may be empty. Then no author credit shows and nothing breaks.
     - When given, a credit shows the author name, linked to `uri`, with the author image (`photoUri`) where appropriate.
     - Each displayed photo has a "View on Google Maps" link to its `googleMapsUri`.
   - None of these fields are persisted. They live only while the active screen uses them (see item 3).
   - Files added to section A: `src/components/GoogleAttribution.tsx` (with `PlaceAttributions` and `PhotoAttribution` helpers), `src/lib/maps-query.ts` (the shared no-reuse query settings) and `src/__tests__/maps-attribution.test.ts`. `NearbyPlace` gains `attributions` and `photoMeta`.

## C. Migration strategy
- **Saved spots:** the first `loadSavedSpots()` after the update reads the old objects. Each entry with a string `id` is kept as `{ id }`, other fields are dropped, and the list is written straight back. Entries that don't match are skipped and nothing crashes. This runs on every load and does nothing once the data is already ID-only. No user action is needed and the list is kept.
- **Old place names in liked/rejected:** a one-time step, guarded by a version flag `nsh.migrations.places-v1`. It runs before the saved spots are cut down to IDs only:
  1. From the old saved-spot objects, build a temporary map of each exact `name` to the set of Place IDs that carry that name. It is kept in memory and discarded after the step.
  2. **Convert:** a `liked` or `rejected` entry that exactly matches one name (case-sensitive, no trimming, no fuzzy matching) whose set holds exactly one Place ID becomes `place:<placeId>`. It stays in the same list, and duplicates are removed afterwards.
  3. **Keep:**
     - successfully converted `place:<placeId>` entries
     - entries already in `place:<id>` form
     - entries that can be positively identified as built-in NSH app IDs from the existing NSH-owned suggestion and activity lists. These are app-owned data, not Google Places content, and are not erased.
  4. **Remove once:** only the remaining entries from before the update that can't be positively identified as a converted Google Place ID, an existing `place:<id>`, or a known built-in NSH app ID. Those free-text entries are ambiguous and may include old Google place names.
  5. Only `liked` and `rejected` are touched. Every other profile field is saved back exactly as it was.
  6. Set `nsh.migrations.places-v1 = "done"`. The step never runs again, so new non-Maps likes and rejections (including free-text ones) are never erased later. Delete Everything clears the flag along with all data, so a fresh start has nothing to migrate.
  - From now on, Find Nearby stores only `place:<placeId>`. Other screens behave exactly as today.
  - Trade-off: this one-time cleanup may reset some old free-text like/dislike history (for example AI idea titles), so an idea someone passed on before might be suggested again. Built-in NSH suggestions are kept. It does not affect contacts, triggers, interests, faith settings, profile settings or any other profile data. From then on, likes and dislikes on other screens work exactly as before.

## D. Tests
1. `spots.test.ts`
   - Old full objects become `[{id}]` in storage, with order and count kept.
   - Bad or missing entries are skipped.
   - Running it again is harmless.
   - Toggle and remove keep the ID-only shape.
   - Refreshed details are never written to `nsh.savedSpots`: a test reads storage after details are loaded.
1b. Liked/rejected migration (in `spots.test.ts`)
   - An exact known place name with one Place ID becomes `place:<id>`, in the same list (liked or rejected).
   - Unmatched and ambiguous old free-text entries are removed once.
   - Entries already in `place:<id>` form are kept.
   - Known built-in NSH app IDs are kept.
   - Every other profile field is deep-equal before and after.
   - After the migration, new non-Maps likes and rejections (Pick, Moment, Animals, Game Plan) are saved and kept normally.
   - Running it a second time with `nsh.migrations.places-v1` set changes nothing. New free-text likes survive.
   - A future Find Nearby TRY THIS / NOT THIS stores `place:<id>`, never the name.
2. `getPlaceDetails`, with a mocked gateway (in `spots.test.ts` or a new `place-details.test.ts`)
   - Correct URL with the ID safely encoded, and the small field mask.
   - Normal Place ID strings are accepted. No format pattern is checked.
   - Empty, non-string and oversized (over 512 characters) values are rejected before any request is made.
   - Unknown or obsolete IDs (Google returns not found, invalid argument, or another error) return `{ status: "unavailable" }`.
   - Not found or other errors return `{ status: "unavailable" }`.
3. `maps-cache.test.ts`
   - `shouldPersistQuery` returns false for `"nearby"`, `"confidence-nearby"` and `"place-details"`.
   - The shared `mapsQueryOptions` sets `staleTime: 0` and `gcTime: 0`, with refetch on mount.
   - With a real `QueryClient`, a Maps query's data is gone once its last screen stops using it. Opening it again calls the mocked server again instead of reusing old data.
   - A non-Maps query (for example `"moment"`) keeps its existing staleTime and gcTime.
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
   - The exact masks are checked:
     - The Text Search mask contains `places.attributions`, `places.photos.name`, `places.photos.authorAttributions` and `places.photos.googleMapsUri`.
     - The Place Details mask contains `attributions`, `photos.name`, `photos.authorAttributions` and `photos.googleMapsUri`.
   - **Place attributions**, with a mocked gateway:
     - With them: `provider` and `providerUri` come through unchanged and render as "Data: <provider>", linked when `providerUri` is given. There is no `providerName` field anywhere.
     - Without them: an empty list, nothing extra rendered, no crash.
   - **Photo attributions:**
     - Empty `authorAttributions`: the photo renders safely with no author credit.
     - Supplied: displayName, plus a link to `uri`, and `photoUri` when given, are rendered.
     - The photo's `googleMapsUri` comes through and renders as the "View on Google Maps" link.
   - **Photo resource name stays on the server:**
     - With a mocked gateway, the media request URL contains the first photo's resource name, so it is available to and used by the server.
     - The value appears nowhere in the client-facing result of `findNearby` or `getPlaceDetails` (a deep search of the result).
     - It is not in `console` output (log calls are spied on), not in any `nsh.*` key, and not in any query-cache entry.
   - `GoogleAttribution` renders the Google Maps attribution. A source check confirms it sits inside the same container as the Places content on each of the 6 surfaces.
   - **Nothing persisted:** after loading results and details, `nsh.savedSpots`, `nsh.query-cache` and every `nsh.*` key contain no attribution, photo or details values. Only `{id}` entries remain.
6. Existing tests are run again, plus a type check and lint on the changed files.

## E. Risks and edge cases
- With nothing reused, every visit to a Maps screen and every saved-list view makes fresh Places calls. This is bounded by the 40-spot cap and 3-at-a-time batching. Paid Maps usage rises, and results load a little slower on return visits.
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
