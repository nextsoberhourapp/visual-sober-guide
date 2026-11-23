# Add approved photo: "Celebrate with dessert"

## Photo check (done at full size)
- File: Joyful_Café_Dessert_for_Two.png, 1448×1086 RGB, exactly 4:3.
- No brand name, logo or readable text on the cups, plates, vase, window, clothing or wheelchairs.
- No alcohol, bottles, cans or wine glasses; only coffee cups, cake and a small flower vase.
- Both wheelchairs look realistic: round wheels, normal spokes, push rims and frames, nothing warped or broken.

## Steps
1. Record the actual starting commit (currently 44ba4f5; may move).
2. Convert to JPG and resize to 1024×768, under 300 KB. Resize and convert only.
3. Upload with lovable-assets; pointer at `src/assets/activities/cake-night.jpg.asset.json`.
4. `src/lib/library/shared.ts`, id "s-cake-night": replace `CALM_CARD` with the photo. Title, "Pick a treat, invite one person", 60 minutes, category and ID unchanged. Keep the `CALM_CARD` import.
5. `src/__tests__/batch-e-pictures.test.ts`: add ONE test confirming only "s-cake-night" uses the photo, counting each activity once. Remove nothing.
6. Do not edit `activity-photo.test.ts` (incl. BATCH_E_CHANGED), `library.test.ts` or `fixtures/builtin-images.json`. Do not delete or weaken any test.
7. Run full tests and typecheck.
8. Phone Preview 412×915: "Be around people", show "Celebrate with dessert" in Light and Dark (2 screenshots); both people, desserts and table sharp, not stretched. (Card is 60 min, so the test browser will use a 60-minute setting.)
9. Report start/end commit, files changed, final size, tests passed/failed/skipped, typecheck; mark anything unchecked NOT VERIFIED.
10. If any other file needs a change or anything unexpected happens, STOP and ask.

## Must not change
`src/lib/activity-photo.ts` and its keywords (no dessert/cake/celebrate keyword), the Game Plan Restaurant photo, other "Be around people" cards, the duplicate-photo rule, other photos, wording, order, saved plans, favorites, settings, subscriptions.

## Rules
Preview only. No publishing or merging. Do not touch fix/android-location-permission-launch3. Stop afterward and wait for review.
