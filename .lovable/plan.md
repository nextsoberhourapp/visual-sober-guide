# Go roller or ice skating photo — plan

## Photo check (full size, 1448×1086 RGB, exactly 4:3)
- No alcohol anywhere. The glowing counter area in the back is fully blurred, with only soft colored lights and people. No bar, taps, bottles, cans, cups or glasses can be seen.
- No readable words, brand names or logos.
  - The red glowing sign in the back is a blurred shape that can't be read.
  - The rink wall shows plain color stripes.
  - The cap, plaid shirt, tops and skates show no marks.
- The skates and wheels look realistic.
  - He wears black quad skates with orange wheels.
  - She wears purple-laced skates with pink wheels.
  - Each skate has four round wheels, with nothing warped or broken.

## Start
- Record the actual Git HEAD when building starts (currently 9993d5b).

## Image
- Convert to JPG at 1024×768, quality 85. Resize and convert only, with no cropping or edits. Target under 300 KB.
- Store it the same way as the pet store photo: a new link file `src/assets/activities/skating-session.jpg.asset.json`.

## Change exactly
- `src/lib/activity-images.ts`, id `skating-session` ("Go roller or ice skating"): swap only `CALM_CARD` for the new photo.
- The caption "60 min · nobody's good at it", minutes, category and ID stay the same. The `CALM_CARD` import stays.
- `src/__tests__/batch-e-pictures.test.ts`: add one new test confirming only `skating-session` uses the new photo, counting each activity once. Nothing is removed.

## Must not change
- `src/__tests__/activity-photo.test.ts` (including `BATCH_E_CHANGED`), `src/__tests__/library.test.ts` and `src/__tests__/fixtures/builtin-images.json`.
- No test is deleted or weakened.
- `src/lib/activity-photo.ts` and its keywords. No skate or skating keyword is added.
- "Skate or scooter loop" keeps its photo, and every other card stays as it is.
- The duplicate-photo rule, other photos, wording, order, saved plans, favorites, settings and subscriptions.
- If any other file needs a change, or anything unexpected happens, I'll stop and ask.

## Verify and report
- Full test suite (run on its own) and type check.
- 412×915 Preview: "Be around people" > "Go roller or ice skating" on the big card and in a small "Or try" tile, in Light and Dark. Both skaters and their skates should be visible, sharp and not stretched.
- Report start and end commits, every file changed, final photo size, tests passed/failed/skipped, type check result, and anything NOT VERIFIED.
- Preview only. No publishing or merging. The Android location branch is not touched.
