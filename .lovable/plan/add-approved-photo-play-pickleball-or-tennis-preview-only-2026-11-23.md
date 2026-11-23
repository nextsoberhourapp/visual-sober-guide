# Add approved photo: Play pickleball or tennis (Preview only)

Start commit: 246f13b (re-checked before building). Photo checked at full size: no readable text, no alcohol, 1448×1086 (4:3). The faint mark on one sneaker was accepted as-is.

## Steps
1. Resize and convert the attached photo only (no crop or edits) to a 1024×768 JPG under 300 KB, then store it with lovable-assets as `src/assets/activities/pickleball.jpg.asset.json`.
2. In `src/lib/activity-images.ts`, on id "pickleball" only: import the pointer and replace `CALM_CARD` with its URL. The title, caption "60 min · easy to pick up", minutes, category and ID stay the same. The CALM_CARD import stays.
3. In `src/__tests__/batch-e-pictures.test.ts`: add one new test confirming only "pickleball" uses the new photo, counting each activity once. Nothing is removed.

## Will not change
- activity-photo.ts and its keywords, activity-photo.test.ts, library.test.ts, the fixture, the duplicate-photo rule, other cards or photos, and saved data.
- If any other file needs a change, I'll stop and ask.

## Verify
- Full test suite and type check.
- At 412×915, Light and Dark: open "Find me something to do" > "Get moving" and show the card big and as a small "Or try" tile. The players, paddles, ball and net should look sharp and unstretched.
- Report the start and end commits, files changed, photo size and test results. Anything I can't check gets marked NOT VERIFIED.

Preview only. No publishing or merging, and the Android location branch stays untouched.
