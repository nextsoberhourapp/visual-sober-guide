# Put the phone text photo on "Text someone one good thing"

The photo shows a hand holding a phone with the sent message "everything is going to be ok". It's 1448×1086. There's no alcohol, bottles or cans. You approved the readable words on the screen.

## What changes
- **Text someone one good thing** ("One line about your day") gets this photo in place of the shared support photo.
- The photo is shrunk evenly to a 1024×768 JPG under 300 KB. Nothing is trimmed or edited.

## Not changed
- The card's wording, 5 minutes and the ID.
- Every other card that uses the support photo keeps it.
- Preview only: no publish, no merge, no Android build.

## Technical details
- Asset: `src/assets/activities/text-good-thing.jpg.asset.json` via lovable-assets.
- `src/lib/library/shared.ts`, `s-share-win`: add the import and change only `support`. The `support` import stays.
- Add "s-share-win" to BATCH_E_CHANGED. Add one test in `batch-e-pictures.test.ts`: exactly one match in libraryIdeas, and the URL ends in text-good-thing.jpg.
- Run the full tests and the type check. Check the big card and small picture at 412×915 and 1280×800, in Light and Dark.
