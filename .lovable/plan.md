# Add approved photo: "Ride your bike somewhere"

## Photo check (done at full size)
- File: Smiling_Cyclist_in_a_Sunlit_Park_1.png, 1448×1086 RGB, exactly 4:3.
- No brand name, logo, decal or readable text on the helmet, bike, clothing or anywhere else. The helmet has only a tiny unreadable surface mark.
- No water bottle, alcohol, bottles or cans. No child or other person; one adult rider only.

## Steps
1. Record the actual starting commit (currently 52c16a7; may move).
2. Convert to JPG and resize to 1024×768, under 300 KB. Resize and convert only: no cropping or edits.
3. Upload with lovable-assets; save pointer at `src/assets/activities/bike-ride.jpg.asset.json` (same as the pet store photo).
4. `src/lib/activity-images.ts`, id "bike-ride": replace `CALM_CARD` with the new photo. Title, caption "40 min · pick a far coffee", minutes, category and ID unchanged. Keep the `CALM_CARD` import.
5. `src/__tests__/batch-e-pictures.test.ts`: add ONE test confirming only "bike-ride" uses the photo, counting each activity once. Remove nothing.
6. Do not edit `activity-photo.test.ts` (incl. BATCH_E_CHANGED), `library.test.ts` or `fixtures/builtin-images.json`. Do not delete or weaken any test.
7. Run the full test suite and typecheck.
8. Phone Preview 412×915: "Find me something to do" > "Get moving", show "Ride your bike somewhere" in Light and Dark (2 screenshots); rider, helmet and bike sharp, not stretched.
9. Report start/end commit, every file changed, final photo size, tests passed/failed/skipped, typecheck. Mark anything not checked NOT VERIFIED.
10. If any other file needs a change, or anything unexpected happens, STOP and ask.

## Must not change
`src/lib/activity-photo.ts` and its keywords (no bike/ride keyword), other "Get moving" cards, the duplicate-photo rule, other photos, wording, order, saved plans, favorites, settings, subscriptions.

## Rules
Preview only. No publishing or merging. Do not touch fix/android-location-permission-launch3. Stop afterward and wait for review.
