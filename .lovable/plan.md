# Put the edited café photo on "Meet for coffee instead"

## What changes
- **Meet for coffee instead** ("30 min · same seat, better drink") gets the edited café photo, where the shelf now holds mugs and plants. It replaces the shared coffee photo on that card.
- The photo is trimmed evenly from 1536×1024 to a 4:3 shape: about 85 pixels come off each side, so both faces stay whole. It's then shrunk to a 1024×768 JPG under 300 KB.

## Not changed
- The card's wording, 30 minutes and other settings. Every other coffee card keeps its photo.
- Preview only: no publish, no merge, no Android build.

## Technical details
- Asset: `src/assets/activities/coffee-meet.jpg.asset.json` via lovable-assets, made from `/mnt/documents/coffee-meet-shelf-fixed.png`.
- `src/lib/activity-images.ts`, id `coffee-meet`: add the import and change only `image: coffee`. The `coffee` import stays.
- Add "coffee-meet" to BATCH_E_CHANGED in `activity-photo.test.ts`. Add one test in `batch-e-pictures.test.ts`: exactly one match in suggestions, and the URL ends in coffee-meet.jpg.
- Run the full tests and the type check. Check the big card and small picture at 412×915 and 1280×800, in Light and Dark.
