# Add approved photo to "Make mocktails for everyone" (d-host-drinks)

Start HEAD: 87c1cb1. I'll check it again before building.

Photo check (full size): two women making a fruit drink in a bright kitchen, with a glass pitcher, two tall straight glasses, fruit and herbs. No brand names, logos, labels or readable text, and no bottles, cans, wine glasses or bar items. The pink fruit pitcher may look like sangria; you accepted it as is. The source is 1448x1086 (4:3).

## 1. Photo
- Resize only to 1024x768 JPG, under 300 KB. No cropping or edits.
- Upload with lovable-assets. The pointer goes in `src/assets/activities/host-mocktails.jpg.asset.json`.

## 2. `src/lib/library/shared.ts`
- Add one import line.
- On `d-host-drinks`, change `CALM_CARD` to the new photo URL. The title, "One recipe, enough for the room", 15 min, category and ID don't change.

## 3. `src/__tests__/batch-e-pictures.test.ts`
- In "calm teal card where no photo truly fits", remove only "d-host-drinks". "ginger-mule", "o-stargaze" and "d-sparkling-mix" stay.
- Add one import line and one test: counting each activity once, only "d-host-drinks" uses the new photo, and its URL ends in `host-mocktails.jpg`.
- No other test is changed or weakened.

## Not changed
- `activity-photo.ts` and its keyword rules, with no new keywords.
- The "Make team-color mocktails" card stays teal.
- The Sparkling water, Smoothie, Ginger lime fizz and Mocktails page drinks.
- `activity-photo.test.ts` and the fingerprint file.
- The duplicate-photo rule.
- Everything else.

If any other file needs a change, or a test fails unexpectedly, I'll stop and ask.

## 4. Verify and report
- Run the full test suite and the type check.
- At 412x915, check "Find me something to do" > "Drink ideas" > "Make mocktails for everyone" in Light and Dark mode, with 2 screenshots.
- Report start and end commit, every changed file, the photo's size, the test totals and the type check result, and mark anything unchecked NOT VERIFIED.

Preview only. No publishing or merging, no other images, and the Android location branch stays untouched.
