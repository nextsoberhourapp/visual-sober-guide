# Add approved photo: "Start a film you've never seen" (Preview only)

## Start
- Record the actual Git HEAD again before building (it was f2ed8ad when I checked).

## Photo (please review the attached preview)
- Source: the attached `Cozy_Couch_Night_with_Snacks.png` (1448×1086).
- The wide version keeps the top 1448×820 of the picture and shrinks it evenly to 1024×580. It's saved as a JPG at quality 85, about 107 KB (109,429 bytes), with no other edits.
- Her whole face, the remote, the chips and the plain water bottle all show, with no logos, readable text or alcohol. Her legs are trimmed at the bottom.
- Store it as a Lovable asset, with the pointer at `src/assets/activities/movie-night.jpg.asset.json`.

## Changes (only these)
- `src/lib/activity-images.ts`: add the import line, and in `movie-night` change only `image: CALM_CARD` to the new photo. Everything else on that card stays the same. The CALM_CARD import stays.
- `src/__tests__/batch-e-pictures.test.ts`: add one import line and one test:
  - The raw `suggestions` list has exactly one match: `movie-night`.
  - The raw `libraryIdeas` list has no match.
  - The URL matches `/^\/__l5e\/assets-v1\/[0-9a-f-]+\/movie-night\.jpg$/`.
- No existing test is changed. The counts stay at 118 and 67.

## Must not change
- "Watch a stand-up special", "Play a jazz record end to end" and "Movie night with a friend" stay teal cards.
- `activity-photo.ts` and its keywords.
- `activity-photo.test.ts`, `library.test.ts` and the image fixtures.
- Every other photo, the duplicate-photo rule, all wording, order, saved plans, favorites, settings and subscriptions.
- If anything else needs a change, I stop and ask.

## Verify
- Full test suite and type check.
- Check the big card and the small "Or try" tile at 412×915 and 1280×800, in Light and Dark mode.
- In every card, her whole face and the remote must be visible. Trimming the top of her bun is accepted.
- If her face is cut, or a card looks stretched, I stop with a screenshot. Any card I can't reach is marked NOT VERIFIED.
- I'll look at every screenshot one by one, not just a few.
- Report the start and end commit, every changed file, the final size, test results and the type check result, with up to 8 screenshots.

Preview only. No publishing, merging or Android build, and the location branch is untouched.
