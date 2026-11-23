# Splash cool water on your face photo — plan

## Photo check (full size, 1448×1086 RGB, exactly 4:3)
- **Alcohol:** none anywhere. No cups, bottles, cans or drinking glasses. The only glass item is the candle holder on the windowsill, which your plan allows.
- **Words, brands and logos:** none can be read anywhere.
  - The faucet is plain chrome.
  - The towel is plain.
  - The headband has a zigzag pattern only.
  - The pendant has a sun-ray design with small decorative marks around the edge, and nothing readable.
  - The bracelets are plain beads.
  - The wall art is blurred and cut off at the top edge.
- **Note:** it is a night scene, with the moon in the window. Your plan doesn't forbid this.

## Start
- Record the actual Git HEAD when building starts (currently 756bcc4).

## Image
- Convert to JPG at 1024×768, quality 85. Resize and convert only, with no cropping or edits. Target under 300 KB.
- Store it the same way as the pet store photo: a new link file `src/assets/activities/cold-water.jpg.asset.json`.

## Change exactly
- `src/lib/library/shared.ts` line 30, id `q-cold-water` ("Splash cool water on your face"): swap only `CALM_CARD` for the new photo, and add the photo's import at the top.
- "Run the tap cool, splash gently, pat dry", 5 minutes, category and ID stay the same. The `CALM_CARD` import stays.
- `src/__tests__/batch-e-pictures.test.ts`: add one new test confirming only `q-cold-water` uses the new photo, counting each activity once. Nothing is removed.
- The existing test that photoFor("Splash cold water on your face", undefined, "quiet") returns the teal card stays unchanged and must still pass.

## Must not change
- `src/__tests__/activity-photo.test.ts` (including `BATCH_E_CHANGED`), `src/__tests__/library.test.ts` and `src/__tests__/fixtures/builtin-images.json`.
- No test is deleted or weakened.
- `src/lib/activity-photo.ts` and its keywords. No water, splash or face keyword is added.
- "Warm shower", "Tidy one small surface", "Do a puzzle" and every other Sit quiet card.
- The duplicate-photo rule, other photos, wording, order, saved plans, favorites, settings and subscriptions.
- If any other file needs a change, or anything unexpected happens, I'll stop and ask.

## Verify and report
- Full test suite (run on its own) and type check.
- 412×915 Preview: "Sit quiet" > "Splash cool water on your face" on the big card and in a small "Or try" tile, in Light and Dark. Her face, hands and the water should be visible, sharp and not stretched.
- Report start and end commits, every file changed, final photo size, tests passed/failed/skipped, type check result, and anything NOT VERIFIED.
- Preview only. No publishing or merging. The Android location branch is not touched.
