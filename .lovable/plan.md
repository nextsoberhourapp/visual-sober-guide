# Put the audiobook photo on "Start an audiobook chapter"

The photo shows a smiling man relaxing on a couch with one earbud in, looking at his phone. Behind him are a bookshelf and plants. It's 1448×1086. There's no alcohol, bottles or cans, and the book spines have no readable titles.

## What changes
- **Start an audiobook chapter** ("Pick one, lie back, just listen") gets this photo in place of the shared breathing photo.
- The photo is shrunk evenly to a 1024×768 JPG under 300 KB. Nothing is trimmed or edited.

## Not changed
- The card's wording, 30 minutes and the ID.
- Every other card that uses the breathing photo keeps it.
- Preview only: no publish, no merge, no Android build.

## Technical details
- Asset: `src/assets/activities/audiobook.jpg.asset.json` via lovable-assets.
- `src/lib/library/shared.ts`, `q-audiobook`: add the import and change only `breathe`. The `breathe` import stays.
- Add "q-audiobook" to BATCH_E_CHANGED. Add one test in `batch-e-pictures.test.ts`: exactly one match in libraryIdeas, and the URL ends in audiobook.jpg.
- Run the full tests and the type check. Check the big card and small picture at 412×915 and 1280×800, in Light and Dark.
