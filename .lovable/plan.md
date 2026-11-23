# Thrift store hunt photo — plan

## Photo check (full size, 1448×1086 RGB, exactly 4:3)
- **Red glass items** (left shelves): these look like decorative vases.
- **Clear cut-glass piece** (left shelf): it is unclear whether this is a vase or a decanter. You accepted the photo as is.
- **Alcohol:** none anywhere else. No bottles, cans, cups or drinking glasses.
- **Words, brands and logos:** none can be read anywhere.
  - The gold label inside the jacket collar is a blurry shape with no readable words.
  - The hat, sunglasses, watch, bags and racks show no marks.

## Start
- Record the actual Git HEAD when building starts (currently 3471728).

## Image
- Convert to JPG at 1024×768, quality 85. Resize and convert only, with no cropping or edits. Target under 300 KB.
- Store it the same way as the pet store photo: a new link file `src/assets/activities/thrift-run.jpg.asset.json`.

## Change exactly
- `src/lib/activity-images.ts`, id `thrift-run` ("Thrift store hunt"): swap only `CALM_CARD` for the new photo.
- The caption "40 min · find one good thing", minutes, category and ID stay the same. The `CALM_CARD` import stays.
- `src/__tests__/batch-e-pictures.test.ts`: add one new test confirming only `thrift-run` uses the new photo, counting each activity once. Nothing is removed.

## Must not change
- `src/__tests__/activity-photo.test.ts` (including `BATCH_E_CHANGED`), `src/__tests__/library.test.ts` and `src/__tests__/fixtures/builtin-images.json`.
- No test is deleted or weakened.
- `src/lib/activity-photo.ts` and its keywords. No thrift, shop or store keyword is added.
- Every other card stays as it is.
- The duplicate-photo rule, other photos, wording, order, saved plans, favorites, settings and subscriptions.
- If any other file needs a change, or anything unexpected happens, I'll stop and ask.

## Verify and report
- Full test suite (run on its own) and type check.
- 412×915 Preview: "Be around people" > "Thrift store hunt" on the big card and in a small "Or try" tile, in Light and Dark, with the time set to 60 minutes in the test browser. Both men and the jacket should be visible, sharp and not stretched.
- Report start and end commits, every file changed, final photo size, tests passed/failed/skipped, type check result, and anything NOT VERIFIED.
- Preview only. No publishing or merging. The Android location branch is not touched.
