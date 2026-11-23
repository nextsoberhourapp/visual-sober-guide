# Add approved photo: "Look for three stars" (Preview only)

Start HEAD: 78132ac (recheck before building).

## Photo
- Wide version from your original: keep the top 1448×800, shrink evenly to 1024×566 JPG (91,324 bytes, ~89 KB). No other edits or brightening. His whole face and all three bright stars show; his knees and hands at the bottom are trimmed.
- Store with lovable-assets → `src/assets/activities/three-stars.jpg.asset.json`.

## Changes
- `src/lib/library/shared.ts`: add one import; on `o-stargaze` only, `CALM_CARD` → the new photo's url. Everything else stays the same, and the CALM_CARD import stays.
- `src/__tests__/batch-e-pictures.test.ts`:
  - Remove only "o-stargaze" from the calm teal card list (ginger-mule and d-sparkling-mix stay).
  - Add one import and one test: suggestions exactly `["o-stargaze"]`, libraryIdeas exactly `["o-stargaze"]`, URL regex `three-stars.jpg`.
  - Counts stay 118/67.

## Not changed
"Watch the sky for five" and its photo; Ginger lime fizz and Sparkling water with fruit stay teal; no keyword rules; activity-photo/library tests and fixtures untouched; all other photos, wording and saved data untouched. If anything else needs changing, I stop and ask.

## Verify
Full tests + type check. Big card and small tile at 412×915 and 1280×800, Light and Dark: his face and all three stars visible, no stretching or blank bars. Stop with a screenshot if a card cuts into his face or a star. Cards I can't reach are marked NOT VERIFIED. I'll show the screenshots in chat and tell you where to find the card in the app.

No publish, merge, Android build or location-branch changes.
