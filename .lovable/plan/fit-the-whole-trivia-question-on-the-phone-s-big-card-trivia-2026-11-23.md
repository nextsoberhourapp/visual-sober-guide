# Fit the whole trivia question on the phone's big card (trivia-night only)

Current HEAD: b134edc. I'll check it again before building.

## What I tested (real phone card at 412x915, no files changed)
I shifted the photo sideways in the live Preview and took screenshots:
- **Default (50%) and 65%:** the question is still cut, ending at "Red Plane".
- **75%:** the full "Red Planet?" and her whole face show.
- **85%:** the full question and her face show. Her hair bun is still in, but the left edge gets close to her shoulder.
- **100%:** both show, but her hair and shoulder are trimmed at the left.
- **Show whole photo, no trimming (object-contain):** everything fits, but it leaves an empty strip under the photo. That isn't needed, because shifting works.

## Proposal
Show this one card's photo shifted to **80% across** (between 75% and 85%) on the big card only. The original image file stays exactly as it is: no cropping, stretching or regenerating.

## Code change (one file)
`src/routes/pick.tsx`: on the big card's photo, add the extra position only when the card is `trivia-night`:
`className={cn("h-64 w-full object-cover", current.id === "trivia-night" && "object-[80%_50%]")}`, using the project's existing `cn` helper. If it isn't already imported there, that's one import line.

## Not changed
- The shared photo display (`Pic` in `src/components/visual.tsx`) and the small "Or try" tiles.
- Every other card, every other photo, the photo file and its pointer.
- The website layout. The big card is the same width there, so the same shift applies. I'll check it.

## Tests
No new test. This is a screen-position change, so screenshots check it. All existing tests stay unchanged and must still pass.

## Verify after approval
- Run the full test suite and the type check.
- Big card at 412x915 in Light and Dark: the woman's face and "Which planet is known as the Red Planet?" fully visible.
- Big card at 1280x800 (website) in Light and Dark.
- Confirm another photo card's big card is unchanged.
- Report start and end HEAD and the changed file. Mark anything unchecked NOT VERIFIED.

Preview only. No publishing, merging, Android build or location-branch changes.
