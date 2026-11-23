# Add trivia photo to "Join a trivia night" (trivia-night)

Start HEAD: 3368030 (your latest). I'll check it again before building.

## Photo check
A smiling woman in glasses points at a trivia screen asking "Which planet is known as the Red Planet?", with people seated at tables. Size is 1672x941 (about 16:9).

Two things for your review, flagged rather than blocking:
- **Readable text:** the screen, the two "Trivia Night" signs, "Round 3" and the score sheet all have readable words. You asked to keep the question, so I'll leave all the text exactly as it is.
- **Clear plastic cup:** there's a tumbler with a lid and a straw on the table. It looks like a soda or iced-drink cup, not a bar glass.

There are no bottles, wine or cocktail glasses, drugs or brand logos.

## Expected crop (estimate, to confirm in Preview)
The big card is narrower than this photo, so it will trim about 9% from each side. That may cut the edge of "Round 3" and the "?" bubble. The woman's face and the question should stay visible. I'll check the real small tile in Preview rather than assume how much it trims. If the face or the question is cut off, I'll stop and show you before changing anything.

## 1. Photo
- From the original only, resize to 1024x576 JPG, keeping the same shape. High-quality resizing, quality about 85, under 300 KB. No cropping, stretching or edits.
- Upload with lovable-assets. The pointer goes in `src/assets/activities/trivia-night-red-planet.jpg.asset.json`.

## 2. One card in `src/lib/activity-images.ts`
- Add the `triviaNightImg` import.
- On `trivia-night`, change only `image: CALM_CARD` to `image: triviaNightImg.url`.
- Everything else stays as it is: "Join a trivia night", "60 min · pick a coffee spot", 60, social, med, people, cheap and easy.
- The `CALM_CARD` import stays.

## 3. One test in `src/__tests__/batch-e-pictures.test.ts`
- Add one import line and one test, with no duplicate removal:
  - The raw `suggestions` list has exactly one match, `trivia-night`.
  - The raw `libraryIdeas` list has no match.
  - The URL matches `/^\/__l5e\/assets-v1\/[0-9a-f-]+\/trivia-night-red-planet\.jpg$/`.
- All existing tests stay as they are. The counts stay at 118 and 67.

## Not changed
- `escape-room`, `volunteer-shift`, `s-cook-together`, `c-learn-words` and `s-board-game`.
- The photo-matching logic, the image fingerprint file, `activity-photo.test.ts` and the shared photo display.

If another file needs a change, or an existing test fails, I'll stop and ask.

## 4. Verify and report
- Run the full test suite and the type check.
- Check the photo's size in pixels and KB, and that only `trivia-night` uses it.
- At 412x915 (phone), check the real big card in Light and Dark mode, plus the real small tile if it can be reached. The woman's face and the trivia question must stay visible.
- At 1280x800 (website), check the same big card and small tile, Light and Dark.
- If important content is cut off on either size, I'll stop and show you before changing anything.
- Anything I can't reach is marked NOT VERIFIED. Any simulated crop is labeled MOCKUP.
- Report start and end HEAD, every changed file and the test totals, then stop for your review.

Preview only. No publishing, merging, Android build or location-branch changes.
