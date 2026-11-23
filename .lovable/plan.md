# Add the approved photo to "Shadowbox to music" (Preview only)

Current HEAD: 238e7c9. I'll check it again before building.

## Photo (your choice: resize this one evenly)
- Source is `Joyful_Boxing_Workout_Duo-2.png`, 1448x1086. It's the same file you sent earlier.
- Shrink it evenly to **1024x768 JPG**, quality about 85, under 300 KB.
  - The 4:3 shape stays, with no crop, stretch, recolor or retouching.
- If it ends up over 300 KB, I'll stop and ask.
- Store it with lovable-assets, pointer `src/assets/activities/shadowbox.jpg.asset.json`. This is the only new file.
- Full-size check: no readable text, logos, alcohol, bottles or cans.
  - The woman's shorts have plain side stripes and a tiny unreadable mark at the bottom-right edge.

## Changes
1. `src/lib/library/shared.ts`: add an import for the new photo. On `m-shadowbox`, replace only `CALM_CARD` with the new photo's URL.
   - "Fists loose, light and quick", 15 minutes, move, high, home, solo, free and the ID all stay as they are.
   - The `CALM_CARD` import stays.
2. `src/__tests__/batch-e-pictures.test.ts`: add one import and one test, with no duplicate removal:
   - The raw suggestions list matches exactly `["m-shadowbox"]`.
   - The raw libraryIdeas list matches exactly `["m-shadowbox"]`.
   - The URL matches `/^\/__l5e\/assets-v1\/[0-9a-f-]+\/shadowbox\.jpg$/`.
   - Existing tests stay as they are, and the counts stay 118 and 67.

## Not changed
- "Hit the bag", "Dance to three songs", "Swim easy laps" and their photos.
- `activity-photo.ts` and its keywords: no boxing, shadowbox or music keyword.
- `activity-photo.test.ts` and `builtin-images.json`.
- The duplicate-photo rule, all other photos, wording, order, saved plans, favorites, settings and subscriptions.
- If anything else needs a change, I'll stop and ask.

## Watch point
A 4:3 photo is trimmed more at the top and bottom in the wide small tile. Both faces sit in the upper middle, so they should stay visible. I'll confirm this on the real screens.

## Verify
- Run the full test suite and the type check.
- Open "Find me something to do" and check the big card and the small "Or try" tile:
  - at phone size (412x915) and website size (1280x800)
  - in Light and Dark mode, with up to 8 screenshots.
- Both faces and both front fists must be visible and sharp. Trimming the top of the man's hair or the woman's back fist is fine.
- If any card cuts into a face or a front fist, or looks stretched, I'll stop and send a screenshot without making changes.
- A card I can't reach is marked NOT VERIFIED.
- Report start and end commits, files changed, the photo's size, and test and type-check results.

Preview only. No publishing, merging, Android build or location-branch changes.
