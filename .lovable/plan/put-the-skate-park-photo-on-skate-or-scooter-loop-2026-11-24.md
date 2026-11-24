# Put the skate park photo on "Skate or scooter loop"

The photo shows two friends laughing at a skate park, one on a skateboard and one on a scooter. It's 1448×1086. I saw no alcohol, bottles or cans, and the graffiti is too abstract to read.

## Two things to know
- **No helmets:** the card says "Helmet on, smooth path, easy pace", but neither of them is wearing a helmet.
- **Shoe stripe:** the skateboarder's black shoes have a side stripe that looks like a well-known shoe brand's mark.
If either one bothers you, tell me before you approve and I'll hold the photo.

## What changes
- **Skate or scooter loop** gets this photo in place of the shared steps photo.
- The photo is shrunk evenly to a 1024×768 JPG under 300 KB. Nothing is trimmed or edited.

## Not changed
- The card's wording, 30 minutes, the active-only setting and the ID.
- Every other card that uses the steps photo keeps it.
- Preview only: no publish, no merge, no Android build.

## Technical details
- Asset: `src/assets/activities/skate-loop.jpg.asset.json` via lovable-assets.
- `src/lib/library/shared.ts`, `m-skate`: add the import and change only `steps`. The `steps` import stays.
- Add "m-skate" to BATCH_E_CHANGED. Add one test in `batch-e-pictures.test.ts`: exactly one match, and the URL ends in skate-loop.jpg.
- Run the full tests and the type check. Check the big card and small picture at 412×915 and 1280×800, in Light and Dark, with a non-seated profile.
