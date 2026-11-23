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
5. Remove `s-toast-alt` from the teal-card list in `src/__tests__/batch-e-pictures.test.ts`. Add one test confirming only `s-toast-alt` uses this photo.
6. Run all tests and the typecheck.
7. Check the card on mobile Preview at 412×915 in Light and Dark mode.
8. Report the start and end commits, files changed, final size, test results, typecheck result, and anything not verified.

## Rules
Preview only. No publishing or merging. The Android location branch is not touched, and `src/lib/activity-photo.ts` is not touched.
