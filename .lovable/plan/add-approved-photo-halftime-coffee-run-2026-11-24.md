# Add approved photo: "Halftime coffee run"

## Photo
- Made from the attached original (1448×1086): kept the full width, trimmed 30 px off the top and 236 px off the bottom, then shrank it evenly to **1024×580 JPG, about 121 KB**. Nothing was recolored or retouched, and no text was added.
- Still in the picture: her whole face with the sunglasses, both coffee cups, the jersey number and part of the chalkboard. The blurry patch near the bottom of the jersey is trimmed off. There's no alcohol, bottles or cans.

## Changes (preview only)
1. Upload the photo as `src/assets/activities/halftime-coffee.jpg.asset.json`.
2. In `src/lib/activity-images.ts`, the `halftime-coffee` card: change only `image: CALM_CARD` to the new photo. Everything else stays the same, and so does the CALM_CARD import.
3. In `src/__tests__/batch-e-pictures.test.ts`: add one import and one test checking that `halftime-coffee` is found exactly once in suggestions, is not in libraryIdeas, and uses `halftime-coffee.jpg`. The counts stay at 118/67.
4. Run the full tests and the type check. Then take screenshots of the big card and the "Or try" tile at 412×915 and 1280×800, in Light and Dark, and check that her face and both cups show and nothing is stretched. Any card I can't reach is marked NOT VERIFIED.

## Not changed
"Walk at halftime", "Stay in your seat till the quarter ends" and every other Game Day card and photo; "Run snack duty" and "Write your score prediction" stay teal; `activity-photo.ts` and its keyword rules (no new keywords); `activity-photo.test.ts`, `library.test.ts` and `builtin-images.json`; every other photo, the duplicate-photo rule, all wording and order, saved plans, favorites, settings and subscriptions. No publish, no merge, no Android build, and no changes to fix/android-location-permission-launch3.
