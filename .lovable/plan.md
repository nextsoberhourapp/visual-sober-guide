# Add approved photo: "Say one good thing out loud"

## Photo check
- File: Mirror_of_Self-Affirmation.png, 1448×1086, 4:3.
- Sticky notes read exactly: "I AM Strong", "I AM Capable", "I Matter", "I AM Enough", "I Choose Peace", "Good Things Are Coming". No other readable text.
- No brands, logos or labels on the soap pump, candle, pot, mirror or clothing. No alcohol.
- Two soft, blurry clear glass shapes appear in the background. You chose to accept them as is.

## What changes
- Only the card "Say one good thing out loud" (`s-toast-alt`) changes. Its teal placeholder is replaced with this photo.
- The title, caption, time, buttons, favorites and navigation stay the same.
- No other card gets this photo. No other images change.

## Steps
1. Record the actual starting commit.
2. Resize to a 1024×768 JPG under 300 KB. No cropping or editing.
3. Upload it and save the link file at `src/assets/activities/say-one-good-thing.jpg.asset.json`.
4. In `src/lib/library/shared.ts`, line 77, replace `CALM_CARD` with the photo. Keep the `CALM_CARD` import, because other ideas still use it.
5. Test change: add ONE new test in `src/__tests__/batch-e-pictures.test.ts` confirming only `s-toast-alt` uses the new photo, counting each activity once. `s-toast-alt` is not in any teal-card list there, so nothing is removed. Do not edit `src/__tests__/activity-photo.test.ts` (including BATCH_E_CHANGED) or `src/__tests__/fixtures/builtin-images.json`. Do not delete or weaken any existing test.
6. Run all tests and the typecheck.
7. Check the card on mobile Preview at 412×915 in Light and Dark mode.
8. Report the start and end commits, files changed, final size, test results and typecheck result. Mark anything not checked as NOT VERIFIED.
9. If any other file needs a change, or anything unexpected happens, STOP and ask.

## Rules
Preview only. No publishing or merging. The Android location branch is not touched, and `src/lib/activity-photo.ts` is not touched.
