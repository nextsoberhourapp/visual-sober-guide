# Add the approved Game Night photo (Preview only)

## Photo check (done)
- 1448 x 1086, exactly 4:3, clean RGB. It can be imported as-is.
- Zoomed in at full size: there's no brand name, logo or readable word anywhere. The tiles show only single letters, and the marks on the board edge are blurred and can't be read. One thing to know: the board looks like a well-known word game, but no name or logo shows.

## 1. File
- Convert to JPG and resize to exactly 1024 x 768, with no cropping or edits. Keep it under 300 KB and report the final size.
- Upload it the same way as the pet store photo, as src/assets/activities/game-night.jpg.asset.json.

## 2. Changes (only these)
- src/lib/activity-images.ts, "game-night" ("Set up a game night"): the teal card becomes the new photo.
- src/lib/library/shared.ts, "s-board-game" ("Play a board or card game"): the teal card becomes the same photo.
- Titles, captions, minutes, category and IDs stay unchanged. CALM_CARD imports stay wherever other ideas still use them.
- src/__tests__/batch-e-pictures.test.ts: add a test that exactly these two IDs use the new photo and no other built-in idea does. If an existing test lists either ID as a teal card, only that ID is taken off the list. Nothing else is deleted or weakened.

## 3. Unchanged
- src/lib/activity-photo.ts and its keyword rules, with no game keyword added.
- "Play a game together" keeps its bowling photo.
- The duplicate-photo rule stays as it is. If both cards show on one screen, I'll report that the second one turns teal.
- No other photos, wording, order, saved plans, favorites, settings or subscriptions. If any other file needs a change, I'll stop and ask.

## 4. Verify
- Run the full test suite and the type check.
- On a phone-sized Preview (412 x 915), go to "Find me something to do" > "Be around people". Take 4 screenshots: each card in Light and Dark. All three people and the board should be visible, sharp and not stretched.
- Report: start commit (ef4101e) and end commit, files changed, photo size, tests passed/failed/skipped, the type check result, any duplicate-photo teal card, and anything NOT VERIFIED.

Preview only. No publishing or merging, and the Android location branch stays untouched. I'll stop when done and wait for your review.

## Puzzle photo (on hold)
- Your "Do a puzzle" instructions came through, but the photo didn't. Nothing for "Do a puzzle" will change until you attach it. Once it arrives, I'll check it and add it as its own plan.
