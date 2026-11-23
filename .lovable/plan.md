# Second cooking photo for "Cook a dish you've never made" (Preview only)

## Photo check
- Two files were attached. **cookingwomanpic.webp has a large OpenArt watermark across the middle, so it will NOT be used.**
- **Warm_Kitchen_Cooking_Together.png** is clean: 1448 x 1086 (exactly 4:3), no watermark, logo or text; both women's faces, hands, the pot and the stirring are clear. This is the file I'll use.

## 1. File
- Convert to JPG, resize to 1024 x 768 (no crop, no edits), under 300 KB. Report the size.
- Upload the same way as the other photos, as a new pointer: src/assets/activities/cooking-together.jpg.asset.json.

## 2. Changes (only these)
- src/lib/activity-images.ts: "kitchen-new-dish" changes from the man-chopping photo to the new photo. "cook-something" keeps the man-chopping photo. Titles, IDs, captions, minutes, categories unchanged.
- src/__tests__/batch-e-pictures.test.ts: the existing cooking test now checks that "cook-something" uses the man's photo only, "kitchen-new-dish" uses the women's photo only, no other built-in idea uses either, and photoFor("Cooking something new") still returns the teal card. Nothing removed or weakened.

## 3. Unchanged
- Photo matching rules, duplicate-photo rule, every other idea and photo, navigation, timers, Maps, subscriptions, saved data. If any other file needs a change, I stop and ask.

## 4. Verify
- Full test suite and type check.
- Phone-sized Preview 412 x 915, Light and Dark: both cooking cards show their own photo, including when they appear together (two different photos, so the no-repeat rule shouldn't turn either teal). No watermark, distortion, broken images or bad cropping.
- Report start commit (ef4101e) and end commit, files changed, photo size, tests passed/failed/skipped, type check, screenshots, and anything NOT VERIFIED.

Preview only. No publishing, no merging, Android location branch untouched. Stop after for your review.
