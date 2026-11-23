# Add approved photo: "Watch a stand-up special" (Preview only)

Start HEAD: 37e4db6 (recheck before building).

## Photo
- Wide version from your original: keep the top 1448×730, shrink evenly to 1024×516 JPG (71,569 bytes, ~70 KB). No other edits. His whole face, the microphone and his open hand show; the jeans lettering and most of the audience are trimmed away.
- Store with lovable-assets → `src/assets/activities/comedy-special.jpg.asset.json`.

## Changes
- `src/lib/activity-images.ts`: add one import; on `comedy-special` only, `image: CALM_CARD` → the new photo's url. Everything else stays the same, and the CALM_CARD import stays.
- `src/__tests__/batch-e-pictures.test.ts`: one import + one test (suggestions exactly `["comedy-special"]`, libraryIdeas none, URL regex `comedy-special.jpg`). Counts stay 118/67.

## Not changed
play-music and make-a-beat stay teal; no keyword rules; activity-photo/library tests and fixtures untouched; all other photos, wording, order, saved data and subscriptions untouched. If anything else needs changing, I stop and ask.

## Verify
Full tests + type check. Big card and small tile at 412×915 and 1280×800, Light and Dark (8 screenshots): face, microphone and open hand visible, no stretching or blank bars. Stop with a screenshot if a card cuts into his face. Cards I can't reach are marked NOT VERIFIED.

No publish, merge, Android build or location-branch changes.
