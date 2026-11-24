# Add photo to "Ginger lime fizz" (Preview only)

Waiting on: ginger-lime-fizz.jpg (1024 x 768, under 300 KB). Nothing is changed until it is attached.

## Steps
1. Record the real current version (now 23f2e00).
2. Check the attached file at full size: no bottle, copper mug, brand, logo, label, readable text, or anything that looks like alcohol. Confirm it is exactly 1024 x 768 and under 300 KB. If any check fails, stop and tell you. No edits to the photo.
3. Store it like the sparkling water photo: src/assets/activities/ginger-lime-fizz.jpg.asset.json.
4. src/lib/activity-images.ts, card "ginger-mule": add the import, change only `image: CALM_CARD` to the new photo. Everything else stays the same, CALM_CARD import kept.
5. src/__tests__/batch-e-pictures.test.ts: delete only the "calm teal card where no photo truly fits" test; add one import and one test (one match in suggestions, none in libraryIdeas, URL matches the ginger-lime-fizz.jpg pattern).
6. Run tests and type check, verify big card + small tile at 412x915 and 1280x800 in Light/Dark, show screenshots and tap-by-tap directions, commit. No publish.
