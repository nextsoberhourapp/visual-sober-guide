# Add photo: "Long walk with music" (Preview only)

Start version: 7dde5a9.

## Why this card
The photo shows a smiling man walking a sunny park path, phone in hand, with **one earbud in**. That matches "Long walk with music" and its caption, "One ear free, volume low enough to hear traffic", exactly. I checked it at full size: there's no readable brand, logo, label or text, and no alcohol, bottles or cans.

The other card that could fit, "One podcast episode, walking" (headphones on), keeps its current photo.

## Photo
Shrink it evenly from 1448x1086 to a 1024x768 JPG, under 300 KB. The shape stays the same and nothing gets cut off. Save it as `src/assets/activities/long-walk-music.jpg.asset.json`.

## Changes (only these)
1. `src/lib/library/shared.ts`: add the import. On `m-walk-hour`, replace only `walk` with the new photo. The `walk` import stays because other cards use it. The wording, 60 minutes and ID stay the same.
2. `src/__tests__/activity-photo.test.ts`: add "m-walk-hour" to the end of BATCH_E_CHANGED.
3. `src/__tests__/batch-e-pictures.test.ts`: add one import and one test. The suggestions list and the libraryIdeas list each have exactly one match, "m-walk-hour", and the URL ends in long-walk-music.jpg.

Not changed: other walking photos, the keyword rules, the counts and all wording.

## Verify
- Run the full test suite and a type check.
- Check the big card and the small Or try tile on phone and desktop, in Light and Dark. Screenshots go in the reply, along with tap-by-tap directions.
- No publish, no merge and no Android build.
