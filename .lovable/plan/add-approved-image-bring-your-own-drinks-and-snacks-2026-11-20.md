# Add approved image: "Bring your own drinks and snacks"

Preview only. No publishing, merging, or other image changes. Branch fix/android-location-permission-launch3 untouched.

## What changes
- The Game Plan idea "Bring your own drinks and snacks" (currently the teal card) shows your attached cooler-and-snacks photo, exactly as uploaded (no new generation, no stock).
- Title, first step, minutes, navigation and buttons stay the same.
- The photo is used on this one card only.

## Cropping
The card uses a cover crop. The photo is centered on the cooler, so the card will be set to focus on the center so the full cooler, the sparkling water and the snack bowls stay visible. I will check the crop in the Preview and adjust the focus point only if something is cut off.

## Technical details
- Upload the exact file to the CDN: `src/assets/gameday/bring-your-own-cooler.png.asset.json`.
- `src/lib/library/game-plan.ts`: add image type `"cooler"`; set `gp-own-cooler` to `image: "cooler"` (only that entry).
- `src/routes/game-plan.tsx`: add `cooler: coolerImg.url` to `playImages`.
- Not added to the keyword photo matcher, so AI ideas never reuse it.
- Test in `src/__tests__/batch-e-pictures.test.ts`: `gp-own-cooler` uses "cooler"; no other library idea uses it; activity-photo never returns it.

## Verify
Full test run + type check; Game Plan at 412x915 in Light and Dark, screenshots of the card; report files changed and results. Then wait for your approval before publishing.
