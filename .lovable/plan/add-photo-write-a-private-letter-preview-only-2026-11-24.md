# Add photo: "Write a private letter" (Preview only)

Start version: cfbd7c2.

## Photo
A smiling older woman in a sari writing a letter with a pen at a sunny wooden desk, with pink flowers and a sealed envelope beside her. I checked it at full size: there's no readable writing, brand, logo or label, and no alcohol, bottles or cans. The lines on the paper are faint and can't be read.

I'll shrink it evenly from 1448x1086 to a 1024x768 JPG, under 300 KB. The shape stays the same and nothing gets cut off. It will be saved as `src/assets/activities/private-letter.jpg.asset.json`.

## Changes (only these)
1. `src/lib/library/shared.ts`: add the import. On `c-letter`, replace only `art` with the new photo. The `art` import stays, and the wording, 15 minutes and ID stay the same.
2. `src/__tests__/activity-photo.test.ts`: add "c-letter" to the end of BATCH_E_CHANGED.
3. `src/__tests__/batch-e-pictures.test.ts`: add one import and one test. The suggestions list and the libraryIdeas list each have exactly one match, "c-letter", and the URL ends in private-letter.jpg.

Not changed: the art photo on other cards, the keyword rules, the counts and all wording.

## Verify
- Run the full tests and a type check.
- Check the big card and the small Or try tile on phone and desktop, in Light and Dark. Show screenshots and tap-by-tap directions.
- No publish, no merge and no Android build.
