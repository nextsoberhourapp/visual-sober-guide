# Add approved photo: "Make a beat or a mix" (Preview only)

Start HEAD: 261c5cd (recheck before building).

## Photo (preview saved in Files as make-a-beat-preview.jpg)
- Wide version from your original: keep the top 1448×800, shrink evenly to 1024×566 JPG (109,015 bytes, about 106 KB). No other edits or brightening. Both faces and the sound-wave screen show; most of the mixer at the bottom is trimmed.
- Store with lovable-assets → `src/assets/activities/make-a-beat.jpg.asset.json`.

## Changes
- `src/lib/activity-images.ts`: add one import; on `make-a-beat` only, `image: CALM_CARD` → the new photo's url. Everything else stays the same, and the CALM_CARD import stays.
- `src/__tests__/batch-e-pictures.test.ts`: one import + one test (suggestions exactly `["make-a-beat"]`, libraryIdeas none, URL regex `make-a-beat.jpg`). Counts stay 118/67.

## Not changed
The playlist photo and every other photo; c-learn-song and q-sound-bath stay teal; no keyword rules; activity-photo/library tests and fixtures untouched; wording, order and saved data untouched. If anything else needs changing, I stop and ask.

## Verify
Full tests + type check. Big card and small tile at 412×915 and 1280×800, Light and Dark: both faces and the screen visible, no stretching or blank bars. Stop with a screenshot if a card cuts into either face. Cards I can't reach are marked NOT VERIFIED. I'll show the screenshots in chat and give tap-by-tap directions to find the card.

No publish, merge, Android build or location-branch changes.
