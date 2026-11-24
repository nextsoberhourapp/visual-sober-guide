# Put the street photographer photo on "Photo walk, ten photos"

The photo shows a smiling man with a camera on a sunny city street, with a mural, trees and yellow taxis behind him. I looked at it full size and saw no alcohol, bottles or cans. The pattern on his cap and the taxi markings are too blurry to read.

## What changes
- The card **Photo walk, ten photos** ("30 min · phone camera is fine") gets this photo in place of the shared walking photo.
- The photo is shrunk evenly from 1448×1086 to 1024×768 JPG, under 300 KB. Nothing is trimmed or edited.

## Not changed
- The title, wording, 30 minutes, and other settings stay the same. Every other card that uses the walking photo keeps it.
- Preview only: no publish, no merge, no Android build.

## Technical details
- Asset: `src/assets/activities/photo-walk.jpg.asset.json` via lovable-assets.
- `src/lib/activity-images.ts`, id `photo-walk`: add the import and change only `image: walk` to the new url. The `walk` import stays.
- Update the `photo-walk` entry in `fixtures/builtin-images.json` only if that test requires it.
- One test in `batch-e-pictures.test.ts`: exactly one match in suggestions, and the URL ends in photo-walk.jpg.
- Run the full tests and the type check. Check the big card and small picture at 412×915 and 1280×800, in Light and Dark.
