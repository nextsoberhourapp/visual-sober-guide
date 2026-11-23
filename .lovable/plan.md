# Tidy photo: "Tidy one small surface" (Preview only)

## Photo check (full size, done before planning)
- No brand name, logo, label or readable text anywhere. I zoomed in on the wall art, lantern, pot, pillow and clothing: they show only decorative patterns.
- No alcohol, bottles or cans.
- 1448 x 1086 RGB, a true 4:3 shape.

## Steps
1. Record the actual Git HEAD at the start. It was 5755860 when I checked; plan-only automatic commits may move it.
2. Convert to JPG and resize to 1024 x 768, under 300 KB. Resize and convert only: no cropping and no edits.
3. Upload with lovable-assets and add the pointer `src/assets/activities/tidy-surface.jpg.asset.json`, the same way as the pet store photo.
4. `src/lib/library/shared.ts`, `q-tidy-one`: replace `CALM_CARD` with the new photo. The title, "Clear one table, nothing else", 15 minutes, category and ID stay unchanged. The `CALM_CARD` import stays.
5. `src/__tests__/batch-e-pictures.test.ts`: add one test checking that only `q-tidy-one` uses the new photo, counting each activity once. No existing test gets deleted or weakened.

`q-tidy-one` is already on the list of intentionally changed photos in the "built-in photos unchanged" check, so that check and its saved snapshot need no edits.

## Must not change
`src/lib/activity-photo.ts` (no new keywords), "Rearrange one shelf or corner", "Do a puzzle", every other Sit quiet card, the duplicate-photo rule, and all other photos, wording, order, saved plans, favorites, settings and subscriptions. If any other file needs a change, I'll stop and ask.

## Verify
- Full test suite and type check.
- At phone size (412 x 915), open Find me something to do, then Sit quiet, and show "Tidy one small surface" with 2 screenshots in Light and Dark mode. The woman, the duster and the table should be visible, sharp and not stretched.
- Report: start and end commits, every file changed, final photo size, tests passed/failed/skipped and the type check result. Anything I couldn't check will be marked NOT VERIFIED.

Preview only. No publishing or merging, and the Android location branch stays untouched. I'll stop for your review when done.
