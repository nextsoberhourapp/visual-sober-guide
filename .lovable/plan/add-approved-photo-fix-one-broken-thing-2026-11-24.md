# Add approved photo: "Fix one broken thing"

## Photo
- Made from the attached original (1448×1086), shrunk evenly to **1024×768 JPG, about 157 KB**. Nothing was trimmed, recolored or retouched, and no text was added.
- There's no readable text or brand on the cap, the grill or the tools, and no alcohol, bottles or cans.

## Changes (preview only)
1. Upload the photo as `src/assets/activities/fix-one-thing.jpg.asset.json`.
2. In `src/lib/library/shared.ts`, line 80: on `c-fix-thing` only, swap `CALM_CARD` for the new photo. Everything else stays the same, and so does the CALM_CARD import.
3. In `src/__tests__/batch-e-pictures.test.ts`: add one import and one test checking that `c-fix-thing` is found exactly once in suggestions and exactly once in libraryIdeas, and that it uses `fix-one-thing.jpg`. The counts stay at 118/67.
4. Run the full tests and the type check. Then take screenshots of the big card and the "Or try" tile at 412×915 and 1280×800, in Light and Dark, and check that his face, his hand holding the screwdriver and the grill all show and nothing is stretched. Any card I can't reach is marked NOT VERIFIED.

## Not changed
"Rearrange one shelf or corner", "Bake something simple" and every other photo; `activity-photo.ts` and its keyword rules (no new keywords); `activity-photo.test.ts`, `library.test.ts` and `builtin-images.json`; the duplicate-photo rule, all wording and order, saved plans, favorites, settings and subscriptions. No publish, no merge, no Android build, and no changes to fix/android-location-permission-launch3.
