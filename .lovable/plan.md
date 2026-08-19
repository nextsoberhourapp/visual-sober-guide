# Match every activity picture to what the activity actually asks you to do

Today an AI-written idea like "Count fifty outside steps" only gets a picture based on its broad category (outside, quiet, drink...), so it can land on a group collage or a sitting-still photo. Static cards also reuse a few generic photos.

## What changes

1. **Keyword picture matcher**
   Add a small matcher that reads the activity's title and first step and picks the closest photo:
   - walk / steps / outside / sidewalk / fresh air -> walking photo
   - breathe / pause / sit / calm / wave -> quiet reflection photo
   - drink / mocktail / tea / coffee -> alcohol-free drink or coffee photo
   - call / text / friend / meet / group -> people connecting photo
   - pray / scripture / church / gratitude -> faith photo
   - dog / cat / pet / shelter -> animal photo
   - gym / lift / stretch / run -> movement photo
   - game / quarter / halftime / stadium -> game day photo
   - ride / leave / exit / drive home -> transportation / leaving photo
   - paint / write / music / cook -> creative photo
   If nothing matches, fall back to today's category picture, so no card is ever blank.

2. **Use it everywhere AI ideas appear**: the pick screen, the check-in result card, and the blueprint deck.

3. **Fix the mismatched fixed cards**
   - "Count fifty outside steps" and other walk ideas -> walking photo, not the collage
   - "Ride the wave" and breathing -> calm photo, not the gym photo
   - "Stretch on the floor" -> movement photo that reads as stretching
   - Game day "Leave at the 4th" -> leaving/transportation photo, not the activity collage
   - "Walk the block" / "Sit outside" -> outdoor walking and porch photos, not the hero collage
   - "Drive somewhere with a view" -> driving photo

4. **New photos only where the app has no good match** (walking feet on a sidewalk, stepping out a front door, calm breathing pause, stretching at home). Same warm, real, adult style as the current photos.

## Not changing

Colors, fonts, logo, layout, navigation, buttons, titles, copy, flow, voice, AI behavior, subscription. Only the picture chosen for a card.

## Test

Open the pick screen for each category, the check-in result, blueprint, triggers, game day, animals, faith and confidence screens on a phone viewport and confirm each picture reads as its title and instruction, with nothing else changed.

## Technical notes

- New `src/lib/activity-photo.ts` exporting `photoFor(title, firstStep, cat)`; used in `pick.tsx`, `MomentResult.tsx`, `blueprint.tsx` in place of the bare `categoryImages[a.cat]` lookup.
- Adjust `image:` fields for the mismatched entries in `src/lib/activity-images.ts` and the one `image=` prop in `gameday.tsx`.
- Any new JPGs go under `src/assets/`; existing files are not overwritten.
