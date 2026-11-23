# Add the approved photo to "Dance to three songs" (Preview only)

Current HEAD: 017d3a5. I'll check it again before building.

## Photo (your choice: resize this one, bottles accepted)
- Source is `Dancer_s_Neon_Mirror_Groove.png`, 1672x941.
- Shrink it evenly to **1024x576 JPG**, quality about 85, under 300 KB.
  - The shape stays the same, with no crop, stretch, recolor or retouching.
- If it ends up over 300 KB, I'll stop and ask.
- Store it with lovable-assets, pointer `src/assets/activities/dance-three-songs.jpg.asset.json`. This is the only new file.
- Accepted as-is: the two clear bottles at the left and the small mark on the cap.

## Changes
1. `src/lib/library/shared.ts`: add an import for the new photo. On `m-dance`, replace only `CALM_CARD` with the new photo's URL.
   - "Volume up, door closed", 15 minutes, move, high, home, solo, free and the ID all stay as they are.
   - The `CALM_CARD` import stays.
2. `src/__tests__/batch-e-pictures.test.ts`: add one import and one test, with no duplicate removal:
   - The raw suggestions list matches exactly `["m-dance"]`. This works because suggestions already includes the shared library ideas.
   - The raw libraryIdeas list matches exactly `["m-dance"]`.
   - The URL matches `/^\/__l5e\/assets-v1\/[0-9a-f-]+\/dance-three-songs\.jpg$/`.
   - Existing tests stay as they are, and the counts stay 118 and 67.

## Not changed
- "Shadowbox to music" (`m-shadowbox`) stays teal.
- `activity-photo.ts` and its keywords: no dance or music keyword.
- `activity-photo.test.ts` and `builtin-images.json`.
- The boxing and swim photos, the duplicate-photo rule, all other photos, wording, order, saved plans, favorites, settings and subscriptions.
- If anything else needs a change, I'll stop and ask.

## Verify
- Run the full test suite and the type check.
- Open "Find me something to do" and check the big card and the small "Or try" tile:
  - at phone size (412x915) and website size (1280x800)
  - in Light and Dark mode, with up to 8 screenshots.
- His whole face (eyes, nose, smile) and both fists must be visible and sharp. Trimming the very top of the cap is fine.
- If any card cuts into his face or a fist, or looks stretched, I'll stop and send a screenshot without making changes.
- A card I can't reach is marked NOT VERIFIED.
- Report start and end commits, files changed, the photo's size, and test and type-check results.

Preview only. No publishing, merging, Android build or location-branch changes.
