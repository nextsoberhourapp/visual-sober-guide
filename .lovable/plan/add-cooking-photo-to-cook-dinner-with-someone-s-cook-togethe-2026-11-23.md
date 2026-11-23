# Add cooking photo to "Cook dinner with someone" (s-cook-together)

Start HEAD: bad5e2a (checked just now). I'll check it again before building.

Photo check (full size): two adults stirring a pot together in a bright kitchen. No alcohol, bottles, logos, brands or readable text. The source is 1448x1086 (4:3). This is your new photo, not the rejected `cookingwomanpic.webp`.

## 1. Photo
- Resize only to 1024x768 JPG, quality about 85, under 300 KB. No cropping or edits.
- Upload with lovable-assets. The pointer goes in `src/assets/activities/cooking-together.jpg.asset.json`.

## 2. `src/lib/library/shared.ts`
- Add the `cookingTogetherImg` import.
- On `s-cook-together`, change `CALM_CARD` to `cookingTogetherImg.url`.
- Nothing else changes: "Cook dinner with someone", "Pick one dish together", 60, social, med, home, people and cheap stay as they are.
- The `CALM_CARD` import stays.

## 3. `src/__tests__/batch-e-pictures.test.ts`
- Add one import line and one test, with no duplicate removal:
  - The raw `suggestions` list has exactly one match, `s-cook-together`.
  - The raw `libraryIdeas` list has exactly one match, `s-cook-together`.
  - The URL matches `/^\/__l5e\/assets-v1\/[0-9a-f-]+\/cooking-together\.jpg$/`.
- The existing `cooking.jpg` test (cook-something and kitchen-new-dish) and all other tests stay unchanged. The counts stay at 118 and 67.

## Not changed
- `s-board-game`, `c-learn-words`, `cook-something` and `kitchen-new-dish`.
- The photo-matching logic and all other photos.

If another file needs a change, or an existing test fails, I'll stop and ask.

## 4. Verify and report
- Run the full test suite and the type check.
- Check the photo's size in pixels and KB, and that only `s-cook-together` uses it.
- At 412x915, check the small tile and the big card in Light and Dark mode.
- Report start and end HEAD, every changed file and the test totals, and mark anything unchecked NOT VERIFIED.

Preview only. No publishing, merging or Android build.
