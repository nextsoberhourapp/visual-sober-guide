# Add approved photo: "Join a pickup game" (Preview only)

## Start
- Record the actual Git HEAD again before building (it was 26078ef when I checked).

## Photo (please review before approving)
- Source: the attached `Sunlit_Park_Court_Showdown.png` (1448×1086), the full original. You chose to cut off the shoes, which have Nike logos.
- The prepared version keeps the top 1448×700 of the picture and shrinks it evenly to 1024×495. It's saved as a JPG at quality 85, about 159 KB (162,844 bytes), with no other edits. A preview is attached below.
- The preview has no shoes, no logos except the tiny accepted mark on the red-shirt player's shorts, and no text, alcohol, bottles or cans.
- Both main faces are clear.
- **Please check:** the bottom of the basketball is trimmed, so only its top half shows. Keeping the whole ball would bring the shoe tops back into the picture. If you'd rather have the full ball, tell me and I'll revise this plan.
- Store it as a Lovable asset, with the pointer at `src/assets/activities/pickup-game.jpg.asset.json`.

## Changes (only these)
- `src/lib/library/shared.ts`: add the import line, and in `m-pickup-game` replace only `CALM_CARD` with the new photo. Everything else on that card stays the same, including DA. The CALM_CARD import stays.
- `src/__tests__/batch-e-pictures.test.ts`: add one import line and one test:
  - The raw `suggestions` list has exactly one match: `m-pickup-game`.
  - The raw `libraryIdeas` list has exactly one match: `m-pickup-game`.
  - The URL matches `/^\/__l5e\/assets-v1\/[0-9a-f-]+\/pickup-game\.jpg$/`.
- No existing test is changed. The counts stay at 118 and 67.

## Must not change
- "Shoot hoops" stays a teal card. Every other photo stays as it is.
- `activity-photo.ts` and its keywords.
- `activity-photo.test.ts`, `library.test.ts` and the image fixtures.
- DA, find-a-place behavior, the duplicate-photo rule, all wording, order, saved plans, favorites, settings and subscriptions.
- If anything else needs a change, I stop and ask.

## Verify
- Full test suite and type check.
- Using an active profile, check the big card and the small "Or try" tile at 412×915 and 1280×800, in Light and Dark mode.
- In every card, both main faces and the ball must be visible. Trimming the men at the far left and right edges is accepted.
- If a main face is cut, or a card looks stretched, I stop with a screenshot. Any card I can't reach is marked NOT VERIFIED.
- Report the start and end commit, every changed file, the final size, test results and the type check result, with up to 8 screenshots.

Preview only. No publishing, merging or Android build, and the location branch is untouched.
