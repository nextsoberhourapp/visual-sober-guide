# Add approved photo: "Rearrange one shelf or corner"

## Photo
- Made from the attached original (1448×1086): kept the full width, trimmed 93 px off the top and 94 px off the bottom, then shrank it evenly to **1024×636 JPG, about 175 KB**. Nothing was recolored or retouched, and no text was added.
- Still in the picture: her face, her hand on the plant, the shelf and the cat. The book spines show only made-up squiggles, and there's no alcohol, bottles or cans.

## Changes (preview only)
1. Upload the photo as `src/assets/activities/rearrange-shelf.jpg.asset.json`.
2. In `src/lib/library/shared.ts`, line 74: on `c-rearrange` only, swap `CALM_CARD` for the new photo. Everything else stays the same, and so does the CALM_CARD import.
3. In `src/__tests__/batch-e-pictures.test.ts`: add one test checking that `c-rearrange` is found exactly once in suggestions and exactly once in libraryIdeas, and that it uses `rearrange-shelf.jpg`. The counts stay at 118/67.
4. Run the tests and the type check. Then check the big card and the small tile at 412×915 and 1280×800, in Light and Dark, and share the screenshots and tap-by-tap directions.

## Not changed
`q-tidy-one` and its photo; `c-fix-thing` stays teal; `activity-photo.ts` and its keyword rules (no new keywords); `activity-photo.test.ts`, `library.test.ts` and `fixtures/builtin-images.json`; the duplicate-photo rule; all wording and order; saved plans, favorites, settings and subscriptions. No publish, no merge, no Android build, and no changes to fix/android-location-permission-launch3.
