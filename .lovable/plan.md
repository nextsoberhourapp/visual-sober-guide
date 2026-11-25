# Seated stretches: show his face on the small tile

Smallest open item, chosen because the last question was skipped.

## What changes
- On the small "Seated stretches" tile, move the photo framing up so his face shows (same fix already used for "Long walk with music" and "Easy jog").
- The photo, wording, time, order, and the big card stay exactly as they are.

## Where to see it
Home -> Find me something to do -> scroll to "Seated stretches" in the small tiles.

## Checks
- Add one test that the tile uses the face-showing framing.
- Full test suite and type check.
- Screenshots of the small tile and big card, phone and website, Light and Dark.
- Preview only: no publish, merge, or Android build.

## Technical details
- `src/components/visual.tsx` line 635: add `m-chair-moves` to the existing `object-[50%_15%]` condition.
- Test added to the existing tile-crop test file.

Still waiting for your go-ahead separately: the Home -> You "Me" move, the tea photo check, and publishing the /pick speed fix.
