# Add approved Mini golf photo (Preview only)

Photo check done: the file is 1448 x 1086, exactly 4:3, clean RGB, no text or watermark. It can be imported as-is.

## 1. File
- Convert to JPG and resize to exactly 1024 x 768 (no crop, no edits), keeping quality high while staying under 300 KB. Report the final size.
- Upload it the same way as the Hot Cocoa photo, as a new pointer: src/assets/activities/mini-golf.jpg.asset.json.

## 2. Changes (only these)
- src/lib/library/shared.ts, "s-mini-golf": replace CALM_CARD with the new photo. Title, "Pick the place first, then go", 60 min, category, destination flag and ID unchanged.
- src/lib/activity-photo.ts: the "mini golf / minigolf / putt putt" rule points to the new photo, stays first before the golf rule; same words. The comment above it is updated to match. The golf rule and every other rule are unchanged.
- src/__tests__/batch-e-pictures.test.ts: remove "s-mini-golf" from the teal-card list; the "mini golf does not" check now expects the new photo; the "Hit a bucket at the range" → golf check stays.
- New test (same file): built-in "Mini golf" uses the new photo; photoFor("Mini golf") uses the new photo; photoFor("Book a tee time") still uses golf.

## 3. Unchanged
- "Play a game together" keeps its bowling photo.
- Duplicate-photo rule stays (second copy on a screen becomes the teal card).
- No other photos, wording, order, saved plans, favorites, settings or subscriptions. If any other file needs a change, I stop and ask.

## 4. Verify
- Full test suite and type check.
- Phone-sized Preview 412 x 915, Light and Dark: Mini golf card shows the photo, sharp, not stretched; tapping it still opens "pick the place first". Screenshots saved.
- Report start commit (a38f293) and end commit, files changed, photo size, tests passed/failed/skipped, type check, anything not verified.

Preview only. No publishing, no merging, fix/android-location-permission-launch3 untouched. Stop after for your review.
