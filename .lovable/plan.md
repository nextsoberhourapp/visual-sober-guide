# Add puzzle-box photo to "Book an escape room" (escape-room)

Start HEAD: a669d7c (checked just now). I will check it again before building.

Photo check: a man works a brass combination lock on an antique wooden box while holding a symbol card. The room has books, a globe, a map and a clock. No alcohol, drugs, bottles, logos or brands. The clock face may have a tiny maker mark, but it isn't readable at card size. The light is warm and indoor rather than bright daylight. Size is 1448x1086 (4:3).

## 1. Photo
- From the original only, resize to 1024x768 JPG with high-quality resizing, quality about 85, under 300 KB. No cropping or edits.
- Upload with lovable-assets. The pointer goes in `src/assets/activities/escape-room-puzzle-box.jpg.asset.json`.

## 2. One card in `src/lib/activity-images.ts`
- Add the `escapeRoomPuzzleImg` import.
- On `escape-room`, change only `image: CALM_CARD` to `image: escapeRoomPuzzleImg.url`.
- Everything else stays as it is: "Book an escape room", "60 min · brains and teamwork", 60, social, med, people, cheap and easy.
- The `CALM_CARD` import stays.

## 3. One test in `src/__tests__/batch-e-pictures.test.ts`
- Add one import line and one test, with no duplicate removal:
  - The raw `suggestions` list has exactly one match, `escape-room`.
  - The raw `libraryIdeas` list has no match.
  - The URL matches `/^\/__l5e\/assets-v1\/[0-9a-f-]+\/escape-room-puzzle-box\.jpg$/`.
- All existing tests stay as they are. The counts stay at 118 and 67.

## Not changed
- `s-board-game`, `c-learn-words`, `s-cook-together` and `volunteer-shift`.
- The photo-matching logic, the image fingerprint file and `activity-photo.test.ts`.

If another file needs a change, or an existing test fails, I'll stop and ask.

## 4. Verify and report
- Run the full test suite and the type check.
- Check the photo's size in pixels and KB, and that only `escape-room` uses it.
- At 412x915, check the big card in Light and Dark mode.
- Try to reach the small tile. The small tiles only show ideas from a different group than the big card, so if this card doesn't appear there, I'll mark it NOT VERIFIED. I may show a simulated crop, labeled clearly as a MOCKUP and not a verified app screenshot.
- Show the big card in Light and Dark mode.
- Report start and end HEAD, every changed file and the test totals.
- Stop for your review.

Preview only. No publishing, merging, Android build or location-branch changes.
