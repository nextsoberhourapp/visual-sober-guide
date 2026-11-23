# Add approved Cooking photo (Preview only)

Photo check done: 1448 x 1086, exactly 4:3, clean RGB, no text or watermark. It can be imported as-is.

## 1. File
- Convert to JPG, resize to exactly 1024 x 768 (no crop, no edits), under 300 KB. Report the final size.
- Upload the same way as Hot Cocoa / Mini golf, as a new pointer: src/assets/activities/cooking.jpg.asset.json.

## 2. Changes (only these)
- src/lib/activity-images.ts: "cook-something" ("Cook something real") and "kitchen-new-dish" ("Cook a dish you've never made") change from CALM_CARD to the new photo. Titles, captions, minutes, category and IDs unchanged.
- src/__tests__/batch-e-pictures.test.ts: add a test that exactly these two built-in ideas use the new photo and no other does, and that photoFor("Cooking something new") still returns the teal card. No existing test removed or weakened.

## 3. Unchanged
- No cooking keyword added to the photo matching rules.
- "Cook dinner with someone", "Bake something simple", "Cook a meal together" and "Run the grill" keep their pictures.
- Duplicate-photo rule unchanged. Both cards are in the same "creative" group, so they may show on one screen together; then the second shows the teal card. I'll report if that happens.
- Nothing else changes. If any other file needs a change, I stop and ask.

## 4. Verify
- Full test suite and type check.
- Phone-sized Preview 412 x 915: each of the two cards in Light and Dark (4 screenshots); face, chopping and vegetables visible, sharp, not stretched.
- Report start commit (835d1c2) and end commit, files changed, photo size, tests passed/failed/skipped, type check, any duplicate teal card, and anything NOT VERIFIED.

Preview only. No publishing, no merging, fix/android-location-permission-launch3 untouched. Stop after for your review.
