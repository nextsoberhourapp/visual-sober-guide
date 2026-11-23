# Add approved photo: "Play or make a playlist" (Preview only)

Start HEAD: cacb5bc (recheck before building).

## Photo
- Shrink your original evenly from 1448×1086 to a 1024×768 JPG under 300 KB. Same shape, no crop, no other edits.
- Store with lovable-assets → `src/assets/activities/playlist.jpg.asset.json`.

## Changes
- `src/lib/activity-images.ts`: add one import; on `play-music` only, `image: CALM_CARD` → the new photo's url. Everything else stays the same, and the CALM_CARD import stays.
- `src/__tests__/batch-e-pictures.test.ts`: one import + one test (suggestions exactly `["play-music"]`, libraryIdeas none, URL regex `playlist.jpg`). Counts stay 118/67.

## Not changed
make-a-beat and q-sound-bath stay teal; no keyword rules; activity-photo/library tests and fixtures untouched; all other photos, wording and saved data untouched. If anything else needs changing, I stop and ask.

## Verify
Full tests + type check. Big card and small tile at 412×915 and 1280×800, Light and Dark: her face, the headphones and the phone visible, no stretching or blank bars. Stop with a screenshot if a card cuts into her face. Cards I can't reach are marked NOT VERIFIED. I'll show the screenshots in chat and give tap-by-tap directions to find the card.

No publish, merge, Android build or location-branch changes.
