# Add approved Pet store photo (Preview only)

Photo checks done:
- 1448 x 1086, exactly 4:3, clean RGB; it can be imported as-is.
- Brand check at full size: the leash tags and shelf boxes in the background are blurred; no brand name, logo or readable text. OK to proceed.

## 1. File
- Convert to JPG, resize to exactly 1024 x 768 (no crop, no edits), under 300 KB. Report the final size.
- Upload the same way as Hot Cocoa / Mini golf / Cooking, as a new pointer: src/assets/activities/pet-store.jpg.asset.json.

## 2. Changes (only these)
- src/routes/animals.tsx, "pet-store" ("Wander a pet store"): CALM_CARD replaced with the new photo. Title, caption "20 min · free entertainment", where "out" and ID unchanged.
- The CALM_CARD import in animals.tsx is removed only if nothing else in the file uses it.
- src/__tests__/animals-destination.test.tsx: new test that "pet-store" uses the new photo and no other animal idea does. The existing "pet store" search check stays; nothing removed or weakened.

## 3. Unchanged
- Photo matching rules, other animal ideas and photos, page header photo, AI animal ideas, "FIND ONE NEAR ME" and the "pet store" search, duplicate-photo rule, and everything else. If any other file needs a change, I stop and ask.

## 4. Verify
- Full test suite and type check.
- Phone-sized Preview 412 x 915: Animal lovers, set "Out", find "Wander a pet store", Light and Dark (2 screenshots); both people, the puppy and the store visible, sharp, not stretched.
- Report start commit (b3f7538) and end commit, files changed, photo size, tests passed/failed/skipped, type check, and anything NOT VERIFIED.

Preview only. No publishing, no merging, fix/android-location-permission-launch3 untouched. Stop after for your review.
