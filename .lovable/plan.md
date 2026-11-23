# Add the approved photo to "Swim easy laps" (Preview only)

Current HEAD: 495ab35. I'll check it again before building.

## Photo check (done)
- `swim-laps.jpg` is 1024x768 JPG, 160,900 bytes (about 157 KB). That's under 300 KB, so it's used exactly as provided with no edits.
- At full size there's no brand, logo, label or readable text, and no alcohol, bottles or cans.
- The larger `Freestyle_Sprint_Through_Blue_Water.png` (1672x941) will not be used.

## Changes
1. Upload with lovable-assets and add the pointer `src/assets/activities/swim-laps.jpg.asset.json`. This is the only new file.
2. `src/lib/activity-images.ts`: add an import for the new photo. On `swim-laps`, change only `image: CALM_CARD` to the new photo's URL.
   - Title, "30 min · quiet under water", 30 minutes, move, med, alone, cheap and active all stay as they are.
   - The `CALM_CARD` import stays.
3. `src/__tests__/batch-e-pictures.test.ts`: add one import and one test, with no duplicate removal:
   - The raw suggestions list matches exactly `["swim-laps"]`.
   - The raw libraryIdeas list has no match.
   - The URL matches `/^\/__l5e\/assets-v1\/[0-9a-f-]+\/swim-laps\.jpg$/`.
   - Existing tests stay as they are, and the counts stay 118 and 67.

## Not changed
- "Swim at a staffed pool" (`m-swim-out`) stays teal.
- `activity-photo.ts` and its keywords: no swim, pool or water keyword.
- `timer-messages.ts`, `activity-photo.test.ts` and `builtin-images.json`.
- The duplicate-photo rule, all other photos, wording, order, saved plans, favorites, settings and subscriptions.
- If anything else needs a change, I'll stop and ask.

## Verify
- Run the full test suite and the type check.
- At 412x915 in Light and Dark, open "Find me something to do":
  - Check the big card and the small "Or try" tile, with up to 4 screenshots.
  - The cap, goggles, raised arm and hand must be fully visible, with no stretching or empty bars.
  - If something is cut off, I'll stop and send a screenshot without making changes.
  - A tile I can't reach is marked NOT VERIFIED.
- Report start and end commits, files changed, the photo's size, and test and type-check results.

Preview only. No publishing, merging, Android build or location-branch changes.
