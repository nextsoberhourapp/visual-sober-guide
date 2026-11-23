# Add the approved Game Night photo: one photo, one activity (Preview only)

## Photo check (done)
- 1448 x 1086, exactly 4:3, clean RGB. It can be imported as-is.
- Zoomed in at full size: no brand name, logo or readable word anywhere. The tiles show only single letters, and the marks on the board edge are blurred and can't be read. The board does look like a well-known word game, but no name or logo shows.

## 1. Start
- When implementation begins, I'll record the actual current Git HEAD. I won't assume a commit.

## 2. File
- Convert to JPG and resize to exactly 1024 x 768, with no cropping or edits. It will be under 300 KB, and I'll report the final size.
- Upload it the same way as the pet store photo, as a new pointer: src/assets/activities/game-night.jpg.asset.json.

## 3. Changes (only these files)
- src/lib/activity-images.ts, "game-night" ("Set up a game night"): the teal card becomes the new photo. Title, caption, minutes, category and ID stay unchanged.
- src/__tests__/batch-e-pictures.test.ts: add a test confirming that exactly one built-in activity, "game-night", uses the new photo, and that "s-board-game" ("Play a board or card game") still shows its teal card. Nothing is deleted or weakened. If an existing test lists "game-night" as a teal card, only that entry comes off the list, and I'll tell you which test.
- The new photo pointer file is also added.

## 4. Unchanged
- src/lib/library/shared.ts is not touched, so "Play a board or card game" stays a teal card.
- src/lib/activity-photo.ts and its keyword rules stay as they are, with no game keyword added.
- "Play a game together" keeps its bowling photo.
- The duplicate-photo rule stays as it is.
- No other photos, wording, order, saved plans, favorites, settings or subscriptions change.
- If any other file needs a change, or anything unexpected happens, I'll stop and ask.

## 5. Verify
- Run the full test suite and the type check.
- On a phone-sized Preview (412 x 915), go to "Find me something to do" > "Be around people". Screenshot "Set up a game night" in Light and in Dark. All three people and the board should be visible, sharp and not stretched, with no broken images.
- Report: start and end commit, every file changed, final photo size, tests passed/failed/skipped, the type check result, and anything NOT VERIFIED.

Preview only. No publishing or merging, and fix/android-location-permission-launch3 stays untouched. I'll stop when done and wait for your review.

## Puzzle photo (on hold)
- Your "Do a puzzle" instructions came through without the photo. Nothing changes for that card until you attach it.
