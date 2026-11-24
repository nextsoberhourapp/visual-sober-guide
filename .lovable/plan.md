# Put the chair stretch photo on "Seated stretches"

The photo shows a smiling man in a desk chair stretching one arm across his chest, in a sunny home office. It's 1448×1086. There's no alcohol, bottles or cans, and nothing readable.

## What changes
- **Seated stretches** ("Roll shoulders, reach up, twist") gets this photo in place of the shared stretch photo.
- The photo is shrunk evenly to a 1024×768 JPG under 300 KB. Nothing is trimmed or edited.

## Not changed
- The card's wording, 5 minutes and the ID.
- Every other card that uses the stretch photo keeps it.
- Preview only: no publish, no merge, no Android build.

## Technical details
- Asset: `src/assets/activities/seated-stretches.jpg.asset.json` via lovable-assets.
- `src/lib/library/shared.ts`, `m-chair-moves`: add the import and change only `stretch`. The `stretch` import stays.
- Add "m-chair-moves" to BATCH_E_CHANGED. Add one test in `batch-e-pictures.test.ts`: exactly one match in libraryIdeas, and the URL ends in seated-stretches.jpg.
- Run the full tests and the type check. Check the big card and small picture at 412×915 and 1280×800, in Light and Dark.
