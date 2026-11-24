# Add photo: "Easy jog, walk when you need" (Preview only)

Start version: c9a9682.

## Why this card
The photo shows a smiling woman on an easy, relaxed jog along a sunny park path lined with flowers. That fits "Easy jog, walk when you need" ("Shoes on, out the door"), which shows the steps photo right now. I checked it at full size: there's no readable brand, logo, label or text, and no alcohol, bottles or cans.

## Photo
Shrink it evenly from 1448x1086 to a 1024x768 JPG, under 300 KB. The shape stays the same and nothing gets cut off. Save it as `src/assets/activities/easy-jog.jpg.asset.json`.

## Changes (only these)
1. `src/lib/library/shared.ts`: add the import. On `o-jog-easy`, replace only `steps` with the new photo. The `steps` import stays, and the wording, 15 minutes, active-only setting and ID stay the same.
2. `src/__tests__/activity-photo.test.ts`: add "o-jog-easy" to the end of BATCH_E_CHANGED.
3. `src/__tests__/batch-e-pictures.test.ts`: add one import and one test. The suggestions list and the libraryIdeas list each have exactly one match, "o-jog-easy", and the URL ends in easy-jog.jpg.

Not changed: the steps photo on other cards, "Join a group walk or run", the keyword rules, the counts and all wording.

## Verify
- Run the full tests and a type check.
- Check the big card and the small Or try tile on phone and desktop, in Light and Dark, using a non-seated profile. Show screenshots and tap-by-tap directions.
- No publish, no merge and no Android build.
