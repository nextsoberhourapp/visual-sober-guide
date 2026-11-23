# Add approved photo: "Put your feet up" (Preview only)

Start HEAD: a822c13 (recheck before building).

## Photo
- Wide version from your original: keep the band from 110 px down to 1009 px (1448×899), then shrink evenly to 1024×636 JPG (155,257 bytes, ~152 KB). No other edits. His whole face, the dog's face and his raised feet show. The top of his hair is trimmed (you accepted this), and so are the very bottom of his shoe heels and the edge of the coffee table.
- Store with lovable-assets → `src/assets/activities/feet-up.jpg.asset.json`.

## Changes
- `src/lib/library/shared.ts`: add one import; on `q-floor-stretch` only, `CALM_CARD` → the new photo's url. Everything else stays the same, and the CALM_CARD import stays.
- `src/__tests__/batch-e-pictures.test.ts`: one import + one test (suggestions exactly `["q-floor-stretch"]`, libraryIdeas exactly `["q-floor-stretch"]`, URL regex `feet-up.jpg`). Counts stay 118/67.

## Not changed
q-sound-bath stays teal; no keyword rules; activity-photo/library tests and fixtures untouched; all other photos, wording, order, saved data and subscriptions untouched. If anything else needs changing, I stop and ask.

## Verify
Full tests + type check. Big card and small tile at 412×915 and 1280×800, Light and Dark (8 screenshots): his face, the dog's face and his feet visible, no stretching or blank bars. Stop with a screenshot if a card cuts into his face. Cards I can't reach are marked NOT VERIFIED.

No publish, merge, Android build or location-branch changes.
