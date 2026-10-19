# Picked For You: Time-Fit + Scenic Locality Fix (with added safeguards)

Fixes the three observed failures and adds the five requested safeguards. Nothing is published.

## What was confirmed in the code
- Picked for you sorts built-in ideas by a score. A too-long idea only loses 2 points, so at 10 min "Drive somewhere with a view" (30 min) and "Drive out for the sunrise" (60 min) can still show first.
- The Google search only *prefers* places within about 10 miles. It does not drop farther ones, and nothing on Nearby filters by distance. That explains the 98.1-mile result.
- Every Google place card on Nearby shows the "Why" chip, which always includes "Fits N min". That number is just the chosen time, never a real duration.
- The scenic button calls markLiked before anything has been tried.
- AI ideas can have an ordinary title with a first step like "Drive to the lake". Today TRY THIS goes straight to the timer.

## 1. Time fit (failure: 10 min surfaces 30/60 min drives)
- On Picked for you, a scenic drive is shown only when its minutes are no more than the chosen time.
  - Built-in: uses the existing `minutes` (30 for sunset, 60 for sunrise).
  - AI: the card keeps the AI's `minutes`. A scenic AI card longer than the chosen time is hidden.
- Non-scenic cards keep today's ranking unchanged.

## 2. Scenic distance (failure: 98.1-mile result)
- In "Views near you" only, place cards farther than a time-based limit are hidden, along with places that have no known distance:
  - 10 min: 3 mi. 15 min: 5 mi. 30 min: 10 mi. 60 min: 15 mi. (For your review.)
- If nothing is left, the screen shows the existing empty message and SHOW ME ANOTHER tries the next scenic search.
- Meetings and Fun near you: no change.

## 3. No unverified "Fits N min" on real places (failure)
- On every Google place card on Nearby, the time tag is removed from the Why chip. The other tags stay.
- Picked for you idea cards keep "Fits N min", because those durations are ours.

## 4. Scenic tap does not mark liked (safeguard 1)
- FIND A VIEW NEAR ME only goes to `/nearby` with `{ k: "scenic" }`. The `markLiked` call is removed from that button only.
- TRY THIS, SOMETHING DIFFERENT and SURPRISE ME keep today's like/reject behavior.

## 5. Back to the hour after choosing a place (safeguard 2)
- In "Views near you" only, each place card gets one more button: **START MY {N} MIN** (N = the chosen time).
- Tapping it goes to `/hour` with `{ m: profile.minutes, a: "Scenic drive" }`. That fixed label is the only text sent. No place name, address, Maps link, id or other Google content goes to the timer or into storage.
- Nothing starts on its own. Opening the screen, Directions or SHOW ME ANOTHER never starts the timer.

## 6. Tighter scenic detection (safeguard 3)
- Before matching, the phrases "drive-in" and "drive in" are removed from the title, so they don't count as the word "drive".
  - "Drive-in sunset movie" is not scenic.
  - "Drive in movie at sunset" is not scenic.
  - "Drive somewhere with a sunset view" is scenic.
- "ride" is never treated as driving.

## 7. Local guard for AI car-driving steps (safeguard 4)
- New local check `isCarDriveStep(firstStep)`. It's true only when the step has a whole-word car-driving phrase: `drive`, `driving`, `get in your car`, `hop in the car`, `take the car`. "Drive-in" / "drive in" are excluded first. "ride", bike, horse and rideshare words don't count.
- When an AI card that isn't scenic matches:
  - START HERE shows "Pick your destination or route first. Need a place? Tap FIND A PLACE NEAR ME below." in place of the AI step.
  - The main button becomes **FIND A PLACE NEAR ME**, which opens the ordinary Nearby screen with no search parameters. It does not mark the idea liked.
- The AI text never becomes a Maps search or link. Built-in cards are not affected.

## Tests (new and updated, existing Vitest only)
- Time fit: at 10 min no scenic built-in is in the Pick deck. At 30 min, sunset-drive is shown and sunrise-drive is not. A scenic AI card with minutes 45 is hidden at 30 min.
- Distance: the scenic filter keeps 2.9 mi and drops 98.1 mi and unknown distances at 10 min. The limits are exactly 3/5/10/15. Non-scenic modes are not filtered.
- Fits: Nearby place cards have no "time" tag, and whyTags itself is unchanged.
- Scenic button source has no `markLiked`, and TRY THIS still calls it.
- START MY N MIN navigates with `a: "Scenic drive"` only. Its handler references no `p.name`, `address` or `mapsUri`, it only shows in scenic mode, and nothing calls `/hour` on mount.
- Drive-in cases from item 6, plus the existing scenic tests.
- `isCarDriveStep` is true for "Drive to the lake" and "Get in your car and head out". It's false for "Ride your bike", "Go horseback riding", "Take a rideshare", "Drive-in movie night" and "Test-drive a recipe idea"? (hyphenated "test-drive" counts as drive. Listed for your review: proposal is to also exclude "test-drive"/"test drive".)
- The guarded AI card shows the replacement text and FIND A PLACE NEAR ME, and never navigates to `/hour`.
- Still true: getPosition only runs from requestLocation, the location notice comes before USE MY LOCATION, `resultLimit: 9, includePhotos: true`, and meetings queries are unchanged.
- Then the full test suite and type check.

## Exact files
- `src/lib/scenic.ts`: drive-in exclusion, `isCarDriveStep`, distance limits and the filter helper
- `src/routes/pick.tsx`: time fit, no markLiked on the scenic tap, AI driving guard
- `src/routes/nearby.tsx`: scenic distance filter, time tag removed from place cards, START MY N MIN in scenic mode
- `src/__tests__/scenic-drive.test.ts`: tests

No changes to `nearby.functions.ts`, `activity-images.ts`, `profile.ts`, `hour.tsx`, Animals, AI consent or payload, privacy pages, billing, packages, database or native files. If any other file turns out to be needed, I stop and report first.
