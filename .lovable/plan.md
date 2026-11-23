# Hit an arcade photo — plan

## Photo check (full size, 1448×1086 RGB, exactly 4:3)
- No readable words, game names, brand names or logos. The glowing machine signs are fully blurred. One pink neon sign at the top left has letter-like shapes, but they can't be read.
- The basketball has only its normal seams, with no logo. The black T-shirt is plain.
- No alcohol, cups, bottles, cans or glasses anywhere, including the background.
- The woman, the basketball and the arcade hoop machine are clear and sharp.
- Note only: this is an indoor, neon-lit scene, not daylight. Your plan doesn't forbid that.

## Start
- Record the actual Git HEAD when building starts (currently 3a871ef).

## Image
- Convert to JPG at 1024×768, quality 85. Resize and convert only, with no cropping or edits. Target under 300 KB.
- Store it the same way as the pet store photo: a new link file `src/assets/activities/arcade-run.jpg.asset.json`.

## Change exactly
- `src/lib/activity-images.ts`, id `arcade-run` ("Hit an arcade"): swap only `CALM_CARD` for the new photo.
- The caption "45 min · loud and easy", minutes, category and ID stay the same. The `CALM_CARD` import stays.
- `src/__tests__/batch-e-pictures.test.ts`: add one new test confirming only `arcade-run` uses the new photo, counting each activity once. Nothing is removed.

## Must not change
- `src/__tests__/activity-photo.test.ts` (including `BATCH_E_CHANGED` and the "Visit an arcade" check), `src/__tests__/library.test.ts` and `src/__tests__/fixtures/builtin-images.json`.
- No test is deleted or weakened.
- `src/lib/activity-photo.ts` and its keywords. No arcade or basketball keyword is added, and `photoFor("Visit an arcade")` stays teal.
- "Shoot hoops", "Go bowling" and every other card.
- The duplicate-photo rule, other photos, wording, order, saved plans, favorites, settings and subscriptions.
- If any other file needs a change, or anything unexpected happens, I'll stop and ask.

## Verify and report
- Full test suite and type check.
- 412×915 Preview: "Be around people" > "Hit an arcade" on the big card and in a small "Or try" tile, in Light and Dark. The woman, the basketball and the arcade game should be visible, sharp and not stretched.
- Report start and end commits, every file changed, final photo size, tests passed/failed/skipped, type check result, and anything NOT VERIFIED.
- Preview only. No publishing or merging. The Android location branch is not touched.
