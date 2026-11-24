# Travel collage photo on "Make a collage"

## Step 1 — Fix the drink (show first)
- Edit only the tall glass of dark red drink in the taco snapshot so it becomes clear water. Everything else stays exactly the same.
- Save as `/mnt/documents/collage-water-glass.png` and show it to you. Nothing goes on the card until you approve it.

## Step 2 — Put it on the card (after approval)
- Card: **Make a collage** ("Old magazines, scissors, glue", 30 min). Only the photo changes.
- Shrink evenly to 1024x768 JPG under 300 KB. If the edit comes back a different shape, trim evenly to 4:3 first, keeping every face whole.
- Check the big card and the small picture on phone and desktop, in Light and Dark.

## Technical details
- Asset: `src/assets/activities/collage.jpg.asset.json` (made with lovable-assets).
- `src/lib/library/shared.ts`, `c-collage`: add the import and change `art` to `collageImg.url`. The `art` import stays.
- Add "c-collage" to BATCH_E_CHANGED in `activity-photo.test.ts`, and add one test in `batch-e-pictures.test.ts` (one match, URL ends in collage.jpg).
- Run the full test suite and a type check, then commit. Preview only: no publish, merge or Android build.
