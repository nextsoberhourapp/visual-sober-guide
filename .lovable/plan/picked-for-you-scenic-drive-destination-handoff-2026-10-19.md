# Picked For You: Scenic Drive Destination Handoff

Goal: for scenic-drive ideas, the person picks a real view spot before driving. Every other card keeps TRY THIS exactly as today.

## What the person sees
- Scenic-drive card on Picked for you: the main button reads **FIND A VIEW NEAR ME** instead of TRY THIS. SOMETHING DIFFERENT, SURPRISE ME, Change my time, Back and the rest stay the same.
- Tapping it opens the nearby screen titled **"Views near you"**. Location is not requested. The person sees the existing location notice and only USE MY LOCATION asks for location.
- Results, Directions, More Info, phone, attribution, saving and SHOW ME ANOTHER work as they do on the normal nearby screen.
- No new driving instructions. The only way onward is the existing Directions link, once a real place is chosen.

## Scenic detection (new small helper, `src/lib/scenic.ts`)
- `SCENIC_BUILTIN_IDS = ["sunset-drive", "sunrise-drive"]`. Both exist today in `activity-images.ts` ("Drive somewhere with a view", "Drive out for the sunrise").
- `isScenicDrive(card)`: true when the id is in that list, or the title (lowercased, accents removed) has the whole word `drive` AND a whole word from `view | views | scenic | sunrise | sunset`.
  - "Drive somewhere with a view" → scenic
  - "Driving range session" → not scenic ("driving" is not the whole word "drive", and no view word)
  - "Drive to the store" → not scenic
  - "Sunset walk" → not scenic (no "drive")
- Only the title is checked. firstStep and caption are never used.
- `SCENIC_QUERIES` (fixed, for your review):
  1. `scenic overlook`
  2. `waterfront park`
  3. `park with a view`
  4. `nature preserve`

## Pick screen (`src/routes/pick.tsx`)
- If `isScenicDrive(current)`: the main button calls `markLiked(current.id)` (same as TRY THIS today) and goes to `/nearby` with only `{ k: "scenic" }`. Nothing about the card, its text or the profile goes in the address.
- Otherwise: the TRY THIS → `/hour` handler is unchanged.

## Nearby screen (`src/routes/nearby.tsx`)
- `validateSearch` accepts only `"meetings"` or `"scenic"`. Anything else is dropped.
- `scenic = k === "scenic"`. Query: `SCENIC_QUERIES[seed % 4]`, then meetings, then the usual `pickQuery`. SHOW ME ANOTHER rotates through the same seed as today.
- TopBar title: "Views near you" in scenic mode. Meetings and Fun near you are unchanged.
- The `findNearby` call stays `resultLimit: 9, includePhotos: true`, with the same query key shape. Nothing changes in `nearby.functions.ts`, caching or storage.

## Tests (new `src/__tests__/scenic-drive.test.ts`, using vitest source/logic checks like the existing Maps tests)
- `sunset-drive` and `sunrise-drive` are scenic. The real built-in titles from `suggestions` are scenic.
- "Drive somewhere with a view" with an AI-style id is scenic.
- "Driving range session", "Drive to the store", "Sunset walk" and "Test drive a new recipe" are not scenic.
- `SCENIC_QUERIES` equals the 4 approved strings exactly.
- Pick source: the scenic branch navigates to `/nearby` with `search: { k: "scenic" }` only (no `current.title` or `firstStep` in that call). The `/hour` navigate stays in the non-scenic branch.
- Nearby `validateSearch`: `scenic` and `meetings` are kept. `"dog park"`, `"Drive somewhere with a view"` and `""` all give `{}`.
- Nearby source: scenic mode's query comes from `SCENIC_QUERIES` only. `getPosition` appears only inside `requestLocation`. The existing notice-before-button test still passes.
- Speed Pass 1 still holds: `resultLimit: 9, includePhotos: true` is still in nearby, and the existing maps-speed and maps-cache tests are unchanged and passing.
- Meetings queries are unchanged.

Then run the full test suite and the type check.

## Exact files
Application:
- `src/lib/scenic.ts` (new)
- `src/routes/pick.tsx`
- `src/routes/nearby.tsx`

Tests:
- `src/__tests__/scenic-drive.test.ts` (new)

Nothing else changes: Animals, `nearby.functions.ts`, `getPlaceDetails`, Maps caching and storage, AI consent, AI payload and disclosure, privacy pages, billing, packages, database and native files. If the work needs any other file, I stop and report first. Nothing is published or deployed.
