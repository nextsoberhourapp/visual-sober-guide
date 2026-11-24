# Add photo: "Walk the stairs slowly" (Preview only)

Start version: 33fc8b4.

## Photo
- Trimmed from the original 1448x1086 PNG: I kept the full width and the rows from 20 to 840, then shrank it evenly to **1024x580 JPG, about 165 KB**. No other edits.
- What stays: his whole face, hair, hand on the rail, the rail and the stone steps. What's trimmed: a thin strip of trees at the top, plus his boots and the lowest steps.
- Saved the same way as the other photos: `src/assets/activities/walk-the-stairs.jpg.asset.json`.

## Changes (only these)
1. `src/lib/library/shared.ts`: add the import. On `m-stairs`, replace only `steps` with the new photo. The wording, 15 minutes, active-only setting and ID stay the same, and the `steps` import stays.
2. `src/__tests__/activity-photo.test.ts`: add "m-stairs" to the end of BATCH_E_CHANGED.
3. `src/__tests__/batch-e-pictures.test.ts`: add one import and one test. The suggestions list has exactly one match and the libraryIdeas list has exactly one match, both "m-stairs", and the URL matches `walk-the-stairs.jpg`.

Not changed: the keyword rules, `library.test.ts`, `builtin-images.json`, the steps photo on other cards, the counts 118/67, and all wording.

## Verify
- Run the full test suite and a type check.
- Check the big card and the small Or try tile at 412x915 and 1280x800, in Light and Dark, using a non-seated profile. Screenshots go in the reply, along with tap-by-tap directions.
- No publish, no merge and no Android build.
