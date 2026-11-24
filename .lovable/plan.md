# Put the café coffee photo on "Meet for coffee instead"

## Steps
1. **Fix the shelf first.** Edit only the shelf behind her on the left, swapping the bottles for coffee mugs and small plants. Both people, the table, the cups and the window stay exactly the same.
2. **Show you the edited photo** and wait for your OK before it goes on the card. I'll also check it at full size for any leftover bottles, labels or readable text.
3. **Put it on the card.** **Meet for coffee instead** ("30 min · same seat, better drink") gets this photo in place of the shared coffee photo. The photo is resized from 1536×1024 to a 4:3 shape, 1024×768 JPG, under 300 KB. That trims a thin strip from each side, and both faces stay whole.

## Not changed
- The card's wording, 30 minutes and other settings. Every other coffee card keeps its photo.
- Preview only: no publish, no merge, no Android build.

## Technical details
- Edit with `lovable image generate --image <original>`, using a prompt limited to the shelf.
- Asset: `src/assets/activities/coffee-meet.jpg.asset.json` via lovable-assets.
- `src/lib/activity-images.ts`, id `coffee-meet`: add the import and change only `image: coffee`. The `coffee` import stays.
- Add "coffee-meet" to BATCH_E_CHANGED in `activity-photo.test.ts`. Add one test in `batch-e-pictures.test.ts`: exactly one match, and the URL ends in coffee-meet.jpg.
- Run the full tests and the type check. Check the big card and small picture at 412×915 and 1280×800, in Light and Dark.
