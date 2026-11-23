# Add volunteer photo to "Sign up for a volunteer shift" (volunteer-shift)

Start HEAD: d590c6b (checked just now, not 6d0a743, because the cooking crop fix came after it). I'll check it again before building.

Photo check: a smiling man holds a clipboard and pen at an outdoor community sign-up table, with volunteers in the background. No alcohol, drugs, bottles, logos or brands. The papers on the table and the board are blank or unreadable. Size is 1448x1086 (4:3).

## 1. Photo
- From the original only, resize to 1024x768 JPG with high-quality resizing, quality about 85, under 300 KB. No cropping or edits.
- Upload with lovable-assets. The pointer goes in `src/assets/activities/volunteer-sign-up.jpg.asset.json`.

## 2. One card in `src/lib/activity-images.ts`
- Add the `volunteerSignUpImg` import.
- On `volunteer-shift`, change only `image: CALM_CARD` to `image: volunteerSignUpImg.url`.
- Everything else stays as it is: the title, "20 min · find one, book it", 30, social, low, people, free and easy. The caption-versus-minutes mismatch stays too.
- The `CALM_CARD` import stays.

## 3. One test in `src/__tests__/batch-e-pictures.test.ts`
- Add one import line and one test, with no duplicate removal:
  - The raw `suggestions` list has exactly one match, `volunteer-shift`.
  - The raw `libraryIdeas` list has no match.
  - The URL matches `/^\/__l5e\/assets-v1\/[0-9a-f-]+\/volunteer-sign-up\.jpg$/`.
- All existing tests stay as they are. The counts stay at 118 and 67.

## Not changed
- `s-board-game`, `c-learn-words` and `s-cook-together`.
- The photo-matching logic, the image fingerprint file and `activity-photo.test.ts`.

The card is already listed there as a changed card, so I don't expect either to need edits. If another file needs a change, or an existing test fails, I'll stop and ask.

## 4. Verify and report
- Run the full test suite and the type check.
- Check the photo's size in pixels and KB, and that only `volunteer-shift` uses it.
- At 412x915, check the small tile and the big card in Light and Dark mode.
- Report start and end HEAD, every changed file and the test totals, and mark anything unchecked NOT VERIFIED.

Preview only. No publishing, merging, Android build or location-branch changes.
