# Add approved photo: "Play a jazz record end to end" (Preview only)

Start HEAD: 525e718 (recheck before building).

## Photo
- Wide version from your original: keep the top 1448×880, shrink evenly to 1024×622 JPG (140,114 bytes, ~137 KB). No other edits. Her whole face, her hand on the tonearm and the record are visible; the bottom of the turntable is trimmed.
- Store with lovable-assets → `src/assets/activities/jazz-record.jpg.asset.json`.

## Changes
- `src/lib/activity-images.ts`: add one import; on `jazz-record` only, `image: CALM_CARD` → the new photo's url. Everything else stays the same, and the CALM_CARD import stays.
- `src/__tests__/batch-e-pictures.test.ts`: one import + one test (suggestions exactly `["jazz-record"]`, libraryIdeas none, URL regex `jazz-record.jpg`). Counts stay 118/67.

## Not changed
play-music, make-a-beat and comedy-special stay teal; no keyword rules; activity-photo/library tests and fixtures untouched; all other photos, wording, order, saved data and subscriptions untouched. If anything else needs changing, I stop and ask.

## Verify
Full tests + type check. Big card and small tile at 412×915 and 1280×800, Light and Dark (8 screenshots): face, hand and record visible, no stretching or blank bars. Stop with a screenshot if a card cuts into her face. Cards I can't reach are marked NOT VERIFIED.

No publish, merge, Android build or location-branch changes.
