# Add the approved photo to "Sparkling water with fruit"

## The photo (preview shown in chat)
- Cut from the original picture with the "Sparkling Water" bottle trimmed off completely, then sized to 1024×709 JPG (~177 KB).
- It shows the glass close up: lime, lemon and strawberry slices, ice and the red-and-white straw. The bottom of the glass and some of the counter fruit are cut off.
- No bottle, label, brand, readable words or anything that looks like alcohol.

## Changes
1. Upload the photo as `src/assets/activities/sparkling-fruit.jpg.asset.json`.
2. `src/lib/library/shared.ts`: on `d-sparkling-mix` only, replace the teal card with this photo. The teal-card import stays.
3. `src/__tests__/batch-e-pictures.test.ts`: take only "d-sparkling-mix" off the teal-card list ("ginger-mule" stays teal), and add one test checking this card uses sparkling-fruit.jpg.

## Not changed
ginger-mule, the mocktail cards and drink idea photos, the photo keyword rules and their tests, library.test.ts, builtin-images.json, every other photo, the rule against duplicate photos, wording, order, saved plans, favorites, settings, subscriptions.

## Check
Full test suite and type check. Screenshots of the big card and the small tile at phone 412×915 and website 1280×800, in Light and Dark mode. Preview only: no publishing and no Android build.
