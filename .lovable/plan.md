# Add the approved photo to "Hit the bag" (Preview only)

Current HEAD: db55a5f. I'll check it again before building.

## Photo check (done)
- `hit-the-bag.jpg` is 1024x768 JPG, 118,358 bytes (about 116 KB). That's under 300 KB, so it's used exactly as provided with no edits.
- At full size I see no brand, logo, label or readable text, and no alcohol, bottles or cans.
- The gloves and the bag are plain black with red trim, with no marks on them.

## Changes
1. Upload the photo the same way as the swim photo, with the pointer `src/assets/activities/hit-the-bag.jpg.asset.json`. This is the only new file.
2. `src/lib/activity-images.ts`: add an import for the new photo. On `boxing-bag`, change only `image: CALM_CARD` to the new photo's URL.
   - Title, "30 min · get it out", 30 minutes, move, high, alone, cheap and active all stay as they are.
   - The `CALM_CARD` import stays.
3. `src/__tests__/batch-e-pictures.test.ts`: add one import and one test, with no duplicate removal:
   - The raw suggestions list matches exactly `["boxing-bag"]`.
   - The raw libraryIdeas list has no match.
   - The URL matches `/^\/__l5e\/assets-v1\/[0-9a-f-]+\/hit-the-bag\.jpg$/`.
   - Existing tests stay as they are, and the counts stay 118 and 67.

## Not changed
- "Shadowbox to music" (`m-shadowbox`) stays teal.
- `activity-photo.ts` and its keywords: no boxing, bag or gym keyword.
- `activity-photo.test.ts` and `builtin-images.json`.
- The swim photo, the duplicate-photo rule, all other photos, wording, order, saved plans, favorites, settings and subscriptions.
- If anything else needs a change, I'll stop and ask.

## Watch point
The bag sits at the far right edge of the photo. On the big card and the small tile the photo is trimmed mostly at the top and bottom, so the bag should stay visible. I'll confirm this on the real screens.

## Verify
- Run the full test suite and the type check.
- Open "Find me something to do" and check the big card and the small "Or try" tile:
  - at phone size (412x915) and website size (1280x800)
  - in Light and Dark mode, with up to 8 screenshots.
- His face, both gloves and the bag must be visible and sharp. Trimming the top of his hair in the small tile is fine.
- If any card cuts into his face or a glove, or looks stretched, I'll stop and send a screenshot without making changes.
- A card I can't reach is marked NOT VERIFIED.
- Report start and end commits, files changed, the photo's size, and test and type-check results.

Preview only. No publishing, merging, Android build or location-branch changes.
