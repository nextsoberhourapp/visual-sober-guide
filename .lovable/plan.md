# Add a new "Watch game highlights" idea with the couch football photo

There is no "Watch game highlights" card in the app yet, so this adds one.

## What changes
- New idea in Do → Game day: **Watch game highlights**, with the first step "One recap, then decide what's next". It takes 15 min, is low energy, at home, alone, and free. It goes at the end of the Game day list.
- The photo is shrunk evenly from 1448×1086 to 1024×768 JPG, under 300 KB. Nothing is trimmed or edited.
- Each small picture shows his face. If the small picture cuts his face off, I'll stop and show you.

## Not changed
- Every other card, photo, wording and order. Saved plans, favorites, settings and subscriptions stay the same.
- Preview only: no publish, no merge, no Android build.

## Technical details
- Asset: `src/assets/activities/game-highlights.jpg.asset.json` via lovable-assets.
- `src/lib/library/shared.ts`: add `idea("gameday", "gd-highlights", "Watch game highlights", "One recap, then decide what's next", 15, "low", "home", "solo", "free", gameHighlightsImg.url)`.
- Update the idea count tests (119 → 120, and the non-seated count), plus `fixtures/builtin-images.json`.
- One test in `batch-e-pictures.test.ts`: exactly one match, and the URL ends in game-highlights.jpg.
- Run the full tests and the type check. Check the big card and small picture at 412×915 and 1280×800, in Light and Dark.
