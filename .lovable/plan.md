# Add the approved Live Music photo (Preview only)

## Photo check (done)
- The photo is 1448 x 1086, exactly 4:3, clean RGB, so it can be imported as-is.
- I zoomed in at full size on the guitar, speaker, mic, tents, storefronts and clothing. None of them shows a brand name, logo or readable word.
- I found no alcohol anywhere, including the blurred crowd: no cups, cans, bottles or glasses.
- **Small thing to know:** the photo is a sunny daytime street fair, while the card title says "tonight". It isn't a rule problem, so I'll go ahead unless you say stop.

## 1. Start
- When implementation begins, I'll record the actual current Git HEAD. It's 8abade1 right now.

## 2. File
- Convert to JPG and resize to exactly 1024 x 768, with no cropping or edits. It will be under 300 KB, and I'll report the final size.
- Upload it the same way as the pet store photo, as a new pointer: src/assets/activities/live-music.jpg.asset.json.

## 3. Changes (only these files)
- src/lib/activity-images.ts, "live-music" ("Find live music tonight"): the teal card becomes the new photo. The title, the caption "60 min · music is the main event", minutes, category and ID stay unchanged.
- src/__tests__/batch-e-pictures.test.ts: add a test confirming that only "live-music" uses the new photo. Each activity is counted once, because some ideas appear in two of the app's lists. Nothing is deleted or weakened.
- The new photo pointer file is also added.

## 4. Unchanged
- src/lib/activity-photo.ts and its keyword rules stay as they are. The "music" keyword keeps its current photo, and no keyword is added.
- "Play a jazz record end to end", "Play or make a playlist", "Make a beat or a mix" and "Learn one song" stay as they are.
- The duplicate-photo rule stays as it is.
- No other photos, wording, order, saved plans, favorites, settings or subscriptions change.
- If any other file needs a change, or anything unexpected happens, I'll stop and ask.

## 5. Verify
- Run the full test suite and the type check.
- On a phone-sized Preview (412 x 915), go to "Find me something to do" > "Be around people". Screenshot "Find live music tonight" on the big card in Light and in Dark. Both people and the guitarist should be visible, sharp and not stretched.
- Report: start and end commit, every file changed, final photo size, tests passed/failed/skipped, the type check result, and anything NOT VERIFIED.

Preview only. No publishing or merging, and fix/android-location-permission-launch3 stays untouched. I'll stop when done and wait for your review.
