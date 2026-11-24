# Add photo to "Ginger lime fizz" (Preview only)

Photo: Effervescent_Lime_Mint_Ginger_Cooler.png (1448 x 1086). Checked at full size: tall clear glass, pale drink, lime, mint, ginger root. No bottle, copper mug, brand, logo, label, readable text or alcohol look.

## Steps
1. Record the real current version (now 23f2e00).
2. Shrink the photo evenly to 1024 x 768 JPG (same 4:3 shape, nothing cut off, under 300 KB). No other edits.
3. Store it like the sparkling water photo: src/assets/activities/ginger-lime-fizz.jpg.asset.json.
4. src/lib/activity-images.ts, card "ginger-mule": add the import, change only `image: CALM_CARD` to the new photo. Title, "3 min · copper mug optional", 5 minutes, category, energy, social, cost, mobility and ID unchanged. CALM_CARD import kept.
5. src/__tests__/batch-e-pictures.test.ts: delete only the "calm teal card where no photo truly fits" test; add one import and one test (exactly one match "ginger-mule" in suggestions, none in libraryIdeas, URL matches the ginger-lime-fizz.jpg pattern). No other test changed.
6. Run tests and type check; check the big card and small tile at 412x915 and 1280x800 in Light and Dark; show screenshots and tap-by-tap directions; commit. No publish, merge or Android build.
