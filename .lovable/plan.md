# Add approved photo: "Swim at a staffed pool" (Preview only)

## Start
- Record the actual Git HEAD again before building (it was 6f4af61 when I checked).

## Photo
- Source: the attached `Lively_Outdoor_Pool_Day.png` (1672×941). Full-size check passed: no readable brand names, logos or text, and no alcohol, bottles or cans. The faint marks on the umbrellas and the door sign are the ones you already accepted.
- You chose to resize this file. I will shrink it evenly to 1024×576 and save it as a JPG at quality 85, with no crop, retouching or other edits. The shapes differ by under 0.1%, so nothing visibly stretches.
- Stop if the result is 300 KB or more.
- Store it as a Lovable asset, with the pointer at `src/assets/activities/staffed-pool.jpg.asset.json`.

## Changes (only these)
- `src/lib/library/shared.ts`: add the import line, and in `m-swim-out` replace only `CALM_CARD` with the new photo. Everything else on that card stays the same, including DA. The CALM_CARD import stays.
- `src/__tests__/batch-e-pictures.test.ts`: add one import line and one test:
  - The raw `suggestions` list has exactly one match: `m-swim-out`.
  - The raw `libraryIdeas` list has exactly one match: `m-swim-out`.
  - The URL matches `/^\/__l5e\/assets-v1\/[0-9a-f-]+\/staffed-pool\.jpg$/`.
- No existing test is changed. The counts stay at 118 and 67.

## Must not change
- "Swim easy laps" and every other photo.
- `activity-photo.ts` and its keywords. No new keywords are added.
- `activity-photo.test.ts`, `library.test.ts` and the image fixtures.
- Find-a-place behavior and DA.
- The duplicate-photo rule, all other wording, order, saved plans, favorites, settings and subscriptions.
- If anything else needs a change, I stop and ask.

## Verify
- Full test suite and type check.
- Using a light or athletic profile, check the big card and the small "Or try" tile at 412×915 and 1280×800, in Light and Dark mode.
- In every card, both lifeguards, the pool and the swimmers must be visible. Trimming the far left edge of the first lifeguard chair is accepted.
- If a lifeguard is cut off, or a card looks stretched or has blank bars, I stop with a screenshot. Any card I can't reach is marked NOT VERIFIED.
- Report the start and end commit, every changed file, the final pixel size and KB, test results and the type check result, with up to 8 screenshots.

Preview only. No publishing, merging or Android build, and the location branch is untouched.
