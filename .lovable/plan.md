# Go bowling photo — plan

## Photo check (full size, 1672×941 RGB, about 16:9)
- No alcohol, bottles, cans, cups or glasses anywhere.
- No watermark.
- Wall TV screens show only blurry, unreadable score lines. The neon sign is a plain ball-and-pins symbol with no words or brand.
- The gold cap and the clothing have no readable logo. The cap has a tiny unreadable mark.
- All four people, the bowler, the ball and the lanes are clear.
- Note only: this is an evening, neon-lit scene, not daylight. Your plan doesn't forbid that.

## Image
- Convert to JPG at 1024×576, quality 85, with no cropping, edits or filters. Target under 300 KB.
- Store it the same way as the earlier photos: a new link file `src/assets/activities/bowling-night.jpg.asset.json`.
- `src/assets/bowling.jpg` is not touched.

## Activity change
- `src/lib/activity-images.ts`, id `bowling` ("Go bowling"): swap only `CALM_CARD` for the new photo.
- The caption ("60 min · loud, easy, alcohol-optional"), minutes, category, ID and behavior stay the same. The `CALM_CARD` import stays.

## Large card (proposed, bowling only)
- Today the large card in `src/routes/pick.tsx` (line 296) is about 380×256 on the phone. Filling that box cuts roughly 8% off each side, which clips the ball.
- Proposed one-line change: when the card's ID is `bowling`, show the whole photo inside the same box ("contain" instead of "fill"), with the card's own background color behind it.
- The result: the full photo with no cropping or stretching, plus thin bands of about 40 px above and below. The card size, title and style stay the same. Every other activity keeps the current look.
- This means one more file changes (`src/routes/pick.tsx`). Please approve or reject this part on its own.

## Small "Or try" tile
- The tile is about 180×96, close to the photo's shape, so cropping is minimal (only a little off the top and bottom).
- No change is planned to `src/components/visual.tsx`. I'll check the tile after building. If the ball or anyone is cut off, I'll stop and report back without changing it.

## Test
- Add one test in `src/__tests__/batch-e-pictures.test.ts` confirming only `bowling` uses the new photo, counting each activity once.
- No other test edits. `bowling` is already allowed in `activity-photo.test.ts`. No test is deleted or weakened.

## Not changed
- `src/lib/activity-photo.ts` and its keywords.
- Duplicate-photo rules and every other image.
- Captions, navigation, settings, favorites, saved plans and subscriptions.
- Android location code and the `fix/android-location-permission-launch3` branch.

## Verify and report
- Full test suite and type check.
- 412×915 Light and Dark, set to 60 minutes in the test browser so the card appears.
- Check the large card and the "Or try" tile, with screenshots.
- Report start and end commits, files changed, image size, test totals and anything NOT VERIFIED.
- Preview only. No publishing or merging. Stop if anything unexpected comes up.
