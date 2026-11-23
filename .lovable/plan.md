# Add Spanish classroom photo to "Learn ten words in a new language" (c-learn-words)

Start HEAD: 4f4d320 (checked just now). I'll check HEAD again before building.

Photo check: a woman writing in a notebook, with two classmates, a whiteboard of 10 Spanish words, a Spanish textbook, a laptop and a paper coffee cup. No alcohol, no drugs, and no brand logos visible. The whiteboard and book text stay as you asked. The source is 1448x1086 (4:3).

## 1. Photo
- Resize only to 1024x768 JPG, quality about 85, under 300 KB. No cropping or edits.
- Upload with lovable-assets. The pointer goes in `src/assets/activities/spanish-language-study.jpg.asset.json`.

## 2. One card in `src/lib/library/shared.ts`
- Add the `spanishLanguageStudyImg` import.
- On `c-learn-words`, change `CALM_CARD` to `spanishLanguageStudyImg.url`. Nothing else changes: the title, "Pick a free app or a video", 15 min, creative and all other values stay.
- Keep the `CALM_CARD` import. The finished board game card (`s-board-game`) stays untouched.

## 3. One test in `src/__tests__/batch-e-pictures.test.ts`
- Add one import line.
- Add one test with no duplicate removal. Library ideas are also copied into suggestions, so one combined list would list the card twice. The test checks each list on its own:
  - The raw `suggestions` list has exactly one matching entry, with id `c-learn-words`.
  - The raw `libraryIdeas` list has exactly one matching entry, with id `c-learn-words`.
  - The URL matches `/^\/__l5e\/assets-v1\/[0-9a-f-]+\/spanish-language-study\.jpg$/`.
- No existing test is removed, renamed or weakened. The counts stay at suggestions = 118 and libraryIdeas = 67.

## Stop rule
If any existing test fails, I'll report it and ask before changing any other file. This includes the fingerprint file and `activity-photo.test.ts`.

## 4. Verify and report
- Run the full test suite and the type check.
- Check the photo's size in pixels and KB, and that only `c-learn-words` uses it.
- Check the card at 412x915 in Light and Dark mode.
- Report start and end HEAD, the changed files and the test totals, and mark anything unchecked NOT VERIFIED.

Preview only. No publishing, merging or Android build.
