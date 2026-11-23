# Add the approved "Do a puzzle" photo (Preview only)

## Photo check (done)
- The photo is 1448 x 1086, exactly 4:3, clean RGB, so it can be imported as-is.
- I zoomed in at full size on the card backs and faces, the notebook, the pen and the mug. None of them shows a brand name, logo or readable word. The card backs carry only a plain red pattern.
- **Small thing to know:** some corner numbers don't match their cards. For example, the 3 of clubs shows a "2" in its corners. This happens in AI-made images. It isn't a brand problem, so I'll go ahead unless you say stop.

## 1. Start
- When implementation begins, I'll record the actual current Git HEAD. It's 150b1eb right now.

## 2. File
- Convert to JPG and resize to exactly 1024 x 768, with no cropping or edits. It will be under 300 KB, and I'll report the final size.
- Upload it the same way as the pet store photo, as a new pointer: src/assets/activities/puzzle.jpg.asset.json.

## 3. Changes (only these files)
- src/lib/library/shared.ts, "q-puzzle" ("Do a puzzle"):
  - The teal card becomes the new photo.
  - "Finish one crossword or sudoku" becomes "Crossword, sudoku or solitaire". On screen, the caption will read "30 min · crossword, sudoku or solitaire", because the app lowercases the first letter in captions.
  - The title, 30 minutes, category, ID and all other values stay unchanged.
- src/__tests__/batch-e-pictures.test.ts: add a test confirming that only "q-puzzle" uses the new photo and that its line reads "Crossword, sudoku or solitaire". No existing test checks the old line, so nothing else changes and nothing is deleted or weakened.
- The new photo pointer file is also added.

## 4. Unchanged
- src/lib/activity-photo.ts and its keyword rules stay as they are, with no puzzle, card or game keyword added.
- "Set up a game night" keeps its photo, and "Play a board or card game" stays a teal card.
- The duplicate-photo rule stays as it is.
- No other photos, wording, order, saved plans, favorites, settings or subscriptions change.
- If any other file needs a change, or anything unexpected happens, I'll stop and ask.

## 5. Verify
- Run the full test suite and the type check.
- On a phone-sized Preview (412 x 915), go to "Find me something to do" > "Sit quiet". Screenshot "Do a puzzle" in Light and in Dark. The woman, her hand and the cards should be visible, sharp and not stretched, and the new line should show.
- Report: start and end commit, every file changed, final photo size, tests passed/failed/skipped, the type check result, and anything NOT VERIFIED.

Preview only. No publishing or merging, and fix/android-location-permission-launch3 stays untouched. I'll stop when done and wait for your review.
