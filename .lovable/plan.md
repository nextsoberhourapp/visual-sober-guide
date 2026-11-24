# Add approved photo: "Learn one song" (Preview only)

Start HEAD: 0b0aeb2 (recheck before building).

## Photo
- Shrink your original evenly from 1448×1086 to a 1024×768 JPG under 300 KB. Same shape, no crop, no other edits.
- Store with lovable-assets → `src/assets/activities/learn-a-song.jpg.asset.json`.

## Changes
- `src/lib/library/shared.ts`: add one import; on `c-learn-song` only, `CALM_CARD` → the new photo's url. Everything else stays the same, and the CALM_CARD import stays.
- `src/__tests__/batch-e-pictures.test.ts`: one import + one test (suggestions exactly `["c-learn-song"]`, libraryIdeas exactly `["c-learn-song"]`, URL regex `learn-a-song.jpg`). Counts stay 118/67.

## Not changed
The playlist and beat photos and every other photo; q-sound-bath stays teal; no keyword rules; activity-photo/library tests and fixtures untouched; wording, order and saved data untouched. If anything else needs changing, I stop and ask.

## Verify
Full tests + type check. Big card and small tile at 412×915 and 1280×800, Light and Dark: his face, the headphones and the phone visible, no stretching or blank bars. Stop with a screenshot if a card cuts into his face. Cards I can't reach are marked NOT VERIFIED. I'll show the screenshots in chat and give tap-by-tap directions to find the card.

No publish, merge, Android build or location-branch changes.
