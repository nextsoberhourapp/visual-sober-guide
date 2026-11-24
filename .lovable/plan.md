# Add approved photo: "Bake something simple"

## Photo
- Made from the attached original (1448×1086): kept the full width, trimmed 40 px off the top and 46 px off the bottom, then shrank it evenly to **1024×707 JPG, about 163 KB**. Nothing was recolored or retouched, and no text was added.
- Still in the picture: her whole face, both oven mitts and the tray of cookies. There's no readable text or brand (the jar has no label and the oven display can't be read), and no alcohol, bottles or cans.

## Changes (preview only)
1. Upload the photo as `src/assets/activities/bake-cookies.jpg.asset.json`.
2. In `src/lib/library/shared.ts`, line 78: on `c-bake` only, swap `CALM_CARD` for the new photo. Everything else stays the same, and so does the CALM_CARD import.
3. In `src/__tests__/batch-e-pictures.test.ts`: add one import and one test checking that `c-bake` is found exactly once in suggestions and exactly once in libraryIdeas, and that it uses `bake-cookies.jpg`. The counts stay at 118/67.
4. Run the full tests and the type check. Then take screenshots of the big card and the "Or try" tile at 412×915 and 1280×800, in Light and Dark, and check that her face is never cut off and the photo isn't stretched. Any card I can't reach is marked NOT VERIFIED.

## Not changed
The three "Cook…" cards and their photos, and every other photo; `activity-photo.ts` and its keyword rules (no bake, cookie, oven or kitchen keyword); `activity-photo.test.ts`, `library.test.ts` and `builtin-images.json`; the duplicate-photo rule, all wording and order, saved plans, favorites, settings and subscriptions. No publish, no merge, no Android build, and no changes to fix/android-location-permission-launch3.
