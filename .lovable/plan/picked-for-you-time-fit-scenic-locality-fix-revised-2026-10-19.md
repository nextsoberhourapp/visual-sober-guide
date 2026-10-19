# Picked For You: Time-Fit + Scenic Locality Fix (revised)

Fixes the three failures we saw: a 10-minute pick offering a 30- or 60-minute drive, a place 98.1 miles away, and a false "Fits 10 min" on real places. Also adds the requested safeguards. Nothing is published.

## Confirmed current behavior
- Picked for you only down-ranks built-in ideas that run over the chosen time, by 2 points. It never removes them.
- `findNearby` asks Google for 12 places, drops blocked places, keeps the first `resultLimit`, then fetches photos. Distance is worked out but never filtered on. `locationBias` only prefers nearby places.
- Every Nearby place card shows `whyTags(profile)`, and its first tag is always "Fits {chosen} min".
- The scenic button on Picked for you calls `markLiked`.
- The place-card TRY THIS button runs `markLiked(placeRef(p.id))` and refreshes the profile. It does not leave the screen.
- Time options: 5, 10, 15, 20, 30, 60.

## 1. Server-side hard distance filter (`nearby.functions.ts`)
- New optional input `maxDistanceMiles`, a number from 0.5 to 50. When it is missing, nothing changes.
- When it is set, the order is:
  1. Drop blocked places.
  2. Work out straight-line distance with the existing `miles()`.
  3. Drop places beyond the limit, and places with no usable location.
  4. Keep Google's order for what's left.
  5. Keep the first `resultLimit`.
  6. Only then fetch photos.
- Unchanged: `maxResultCount: 12`, field masks, `locationBias`, blocked lists, attribution, photo handling.

## 2. Scenic distance limits (`scenic.ts`)
`SCENIC_MAX_MILES = { 5: 1.5, 10: 3, 15: 5, 20: 7, 30: 10, 60: 15 }`.
- These only keep results close by. The app never says they are driving times.
- If the time isn't in the table, the closest smaller limit is used, never anything bigger.
- In scenic mode only, Nearby sends `maxDistanceMiles: SCENIC_MAX_MILES[profile.minutes]`. Its query key becomes `["nearby", lat, lng, query, 9, true, maxMiles]`. The "nearby" prefix stays, so it is still never saved. All other modes keep today's six-part key and send no distance limit.

## 3. Scenic minimum (`scenic.ts` + `pick.tsx`)
- `MIN_SCENIC_DRIVE_MINUTES = 30`.
- When the chosen time is under 30, scenic cards are removed from the Picked for you deck, built-in and AI alike. An AI time claim makes no difference.
- At 30 or more, a scenic card also needs its own minutes to be no more than the chosen time. Built-in cards use their listed minutes, AI cards use the AI's minutes. Example: at 30, sunset-drive (30) shows and sunrise-drive (60) does not.

## 4. Built-in time fit (`pick.tsx`)
- The built-in backup list on Picked for you keeps only ideas whose minutes are no more than the chosen time. Nothing longer is added back. If a category has nothing that fits, the existing "Pick a different kind of thing" screen shows.
- Non-scenic AI ideas, including planAhead ones, work exactly as they do today.
- Each card now carries its real `minutes`. The Why chip uses `whyTags(profile, { minutes: card.minutes, cat })`. The existing rule then shows the card's own minutes when they are known and fit.
- The "Try one of these instead" tiles use the same time-fit filter.

## 5. Scenic tap does not like the idea
- FIND A VIEW NEAR ME only goes to `/nearby` with `{ k: "scenic" }`. Its `markLiked` call is removed.
- TRY THIS, SOMETHING DIFFERENT and SURPRISE ME keep today's like and reject behavior.

## 6. Tighter scenic title check
Before matching, the phrases `drive-in`, `drive in`, `test-drive` and `test drive` are taken out of the title.
- "Drive-in sunset movie" and "Drive in movie at sunset" are not scenic.
- "Drive somewhere with a sunset view" is scenic.
- The word "ride" by itself is never counted.

## 7. Narrow `isCarDriveStep` (local only)
- It's true only for these phrases: `drive to`, `drive over to`, `drive out to`, `drive toward(s)`, `drive somewhere`, `driving to`, `get in your car`, `hop in the car`, `take the car`.
- It checks after accents are stripped and after `drive-in`, `drive in`, `test-drive`, `test drive`, `driving range` and `drive the ball` are removed.
- "drive" or "driving" alone never counts, and bike, horse, ride and rideshare are never counted.
- When an AI card that isn't scenic matches:
  - START HERE shows "Pick your destination or route first. Need a place? Tap FIND A PLACE NEAR ME below."
  - The main button becomes **FIND A PLACE NEAR ME**. It opens ordinary `/nearby` with no search parameters and does not mark anything liked.
- AI text never becomes a Maps search or link. Built-in cards are not affected.

## 8. Scenic place-card button (`nearby.tsx`)
- In scenic mode only, the place card's TRY THIS becomes **START MY {N} MIN**. There is still one main button, not two.
- On tap it runs `markLiked(placeRef(p.id))`, the same as TRY THIS today, so saving stays ID-only. Then it navigates to `/hour` with `{ m: profile.minutes, a: "Scenic drive" }`.
- No place name, address, Google link, Place ID or search goes to the timer.
- NOT THIS, Directions, phone, More Info, the save heart and SHOW ME ANOTHER are unchanged. Nothing starts the timer by itself.
- Outside scenic mode, TRY THIS is unchanged.

## 9. No unverified time on real places
- The `WhyChip` is removed entirely from every real Google place card on Nearby, in all modes. Those tags (time, energy, pace, standing, trigger safety, social fit) are not verified facts about a real place.
- Real place facts stay: place type, distance, cost, rating, address, hours, Directions, phone, More Info and Google attribution.
- `whyTags` itself is unchanged. Picked for you idea cards keep their WhyChip.

## 10. 30-minute minimum inside scenic Nearby (`nearby.tsx`)
- In scenic mode, Change my time offers only 30 min and 60 min. It uses the existing `pickTime` and saves the profile the same way. It never offers 5, 10, 15 or 20.
- If scenic Nearby opens with a chosen time under 30 (including someone typing `/nearby?k=scenic` directly):
  - No Maps search runs. The query is turned off until at least 30 is chosen.
  - USE MY LOCATION and START MY N MIN are hidden.
  - A short message shows: "Give yourself at least 30 minutes for a scenic drive." Below it are the 30 min and 60 min buttons.
  - The time changes only when the person taps one. Nothing is changed for them.
- Once the time is 30 or more, the screen works as described in sections 1, 2 and 8.
- Ordinary Nearby and Meetings keep all six time options and today's behavior.

## 11. No false "Fits N min" on over-time AI cards (`pick.tsx`)
- `whyTags` itself stays as it is. On Picked for you only, the card's tags are built as follows:
  - If the card's minutes are no more than the chosen time, use `whyTags(profile, { minutes: card.minutes, cat })`. That shows the real time.
  - If the card's minutes are more than the chosen time, use the same call and then remove the "time" tag. No "Fits N min" shows.
- The "Plan this soon" caption on planAhead cards stays exactly as it is.

## Preserved
Maps Speed Pass 1, 12 results asked of Google, blocked-place filtering, Maps results never saved, the location notice, location only from USE MY LOCATION, Google attribution, saved spots kept as Place IDs only, ordinary Nearby, Meetings, Animals, Confidence and Blueprint.

## Tests
**`scenic-drive.test.ts`**
- The distance table covers exactly 5/10/15/20/30/60 and matches the approved miles.
- No scenic card appears at 5, 10, 15 or 20 minutes. An AI scenic card claiming 10 minutes is still left out at 20 minutes. At 30, sunset-drive is shown and sunrise-drive is not.
- Every built-in backup card shown has minutes no more than the chosen time, checked at all six times.
- The drive-in and test-drive titles are not scenic. "Drive somewhere with a sunset view" is scenic.
- `isCarDriveStep` is true for drive to, drive over to, drive out to, drive toward, drive somewhere, driving to, get in your car, hop in the car and take the car. It is false for drive alone, driving alone, drive-in, drive in, test-drive, test drive, driving range, drive the ball, ride your bike, horseback ride and take a rideshare.
- A guarded AI card shows the replacement text and FIND A PLACE NEAR ME, and it never goes to `/hour`.
- The scenic button source has no `markLiked`, and TRY THIS still calls it.
- In scenic mode the place card shows START MY N MIN instead of TRY THIS. It navigates with `a: "Scenic drive"` exactly, and its handler mentions no `p.name`, `address`, `mapsUri`, `p.id` (beyond placeRef) or `query`. Non-scenic TRY THIS is unchanged.
- The scenic query key includes the distance limit, and other modes keep the six-part key.
- Nearby source does not render `WhyChip` or call `whyTags` for place cards, so place cards can't show "Fits", energy, pace, trigger-safety or social-fit claims. The Picked for you source still renders `WhyChip`.
- In scenic mode, the time choices are exactly 30 and 60. START MY N MIN can never appear at 5, 10, 15 or 20, and it is allowed at 30 and 60.
- Opening scenic directly with a 10-minute profile sends no Maps request and shows the 30-minute message. After 30 or 60 is tapped, the request turns on.
- Ordinary Nearby and Meetings still offer all six time options.
- On Picked for you, a 10-minute profile with a 45-minute planAhead AI card shows no "Fits 10 min". A real 10-minute card shows "Fits 10 min". The built-in time-fit tests are unchanged.

**`maps-speed.test.ts` (mocked Google, no real calls)**
- A far place is dropped before `resultLimit`, and it gets zero photo calls.
- When places 1 through 9 are blocked or far, places 10 to 12 can still come back.
- A place with no location is dropped when the limit is on and kept when it is off.
- Without `maxDistanceMiles`, results and photo-call counts match today's existing cases.

**`maps-cache.test.ts`**
- A scenic key with the distance limit is never saved, and it is removed after a restore.

Existing checks stay: getPosition only runs from requestLocation, the location notice comes before USE MY LOCATION, `resultLimit: 9, includePhotos: true`, and meetings queries are unchanged. Then the full test suite and the type check.

## Exact files
Application:
- `src/lib/nearby.functions.ts`
- `src/lib/scenic.ts`
- `src/routes/pick.tsx`
- `src/routes/nearby.tsx`

Tests:
- `src/__tests__/scenic-drive.test.ts`
- `src/__tests__/maps-speed.test.ts`
- `src/__tests__/maps-cache.test.ts`

No changes to `activity-images.ts`, `profile.ts`, `hour.tsx`, Animals, Confidence, Blueprint, AI consent or payload, privacy pages, billing, packages, database or native files. If any other file is needed, I stop and report first.
