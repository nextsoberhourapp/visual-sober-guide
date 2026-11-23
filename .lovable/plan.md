# Fruit smoothie photo: "Blend a fruit smoothie" (Preview only)

## Photo check (full size, done before planning)
- No brand name, logo, label or readable text anywhere.
- No alcohol, bottles or cans. The scene shows a plain glass of berry smoothie, bananas, berries, a white bowl, a potted plant and a wooden board.
- 1448 x 1086 RGB, a true 4:3 shape.

## Steps
1. Record the actual Git HEAD at the start. It was ada5869 when I checked; plan-only automatic commits may move it.
2. Convert to JPG and resize to 1024 x 768, under 300 KB. Resize and convert only: no cropping and no edits.
3. Upload with lovable-assets and add the pointer `src/assets/activities/smoothie.jpg.asset.json`, the same way as the pet store photo.
4. `src/lib/library/shared.ts`, `d-smoothie`: replace `CALM_CARD` with the new photo. The title, "Frozen fruit, splash of juice", 5 minutes, category and ID stay unchanged. `CALM_CARD` remains imported there because other ideas still use it.
5. `src/__tests__/batch-e-pictures.test.ts`:
   - In "calm teal card where no photo truly fits", remove only `"d-smoothie"` and keep the other five IDs.
   - Add one test checking that only `d-smoothie` uses the new photo, counting each activity once.
   - No other test gets deleted or weakened.

`d-smoothie` is already on the list of intentionally changed photos in the "built-in photos unchanged" check, so that check and its saved snapshot need no edits.

## Must not change
`src/lib/activity-photo.ts` (no new keywords), "Sparkling water with fruit", "Make mocktails for everyone", "Ginger lime fizz", every Mocktails drink, the duplicate-photo rule, and all other photos, wording, order, saved plans, favorites, settings and subscriptions. If any other file needs a change, I'll stop and ask.

## Verify
- Full test suite and type check.
- At phone size (412 x 915), open Find me something to do, then Drink ideas, and show "Blend a fruit smoothie" with 2 screenshots in Light and Dark mode. The glass and fruit should be visible, sharp and not stretched.
- Report: start and end commits, every file changed, final photo size, tests passed/failed/skipped and the type check result. Anything I couldn't check will be marked NOT VERIFIED.

Preview only. No publishing or merging, and the Android location branch stays untouched. I'll stop for your review when done.
