# Add photo to "Walk and talk with someone" (Preview only)

Photo: Friends_Laughing_Through_the_Garden.png (1448 x 1086). Checked at full size: two women laughing on a park path. No readable brand, logo, label or text, and no alcohol, bottles or cans.

## Steps
1. Record the current version (5229403).
2. Shrink the photo evenly to a 1024 x 768 JPG (same 4:3 shape, nothing cut off, under 300 KB). No other edits.
3. Store it as src/assets/activities/walk-and-talk.jpg.asset.json.
4. src/lib/library/shared.ts, "o-walk-friend": add the import and replace only CALM_CARD with the new photo. Wording, 30 minutes, outside, med, out, people, free and the ID stay the same. The CALM_CARD import stays.
5. src/__tests__/batch-e-pictures.test.ts: add one import and one test (exactly one match "o-walk-friend" in suggestions and in libraryIdeas, and the address ends in walk-and-talk.jpg). No other test is changed; counts stay 118 and 67.
6. Not touched: other walk and steps photos, today's other photos, the photo keyword rules, activity-photo and library tests, the built-in photo list (this card is already on its list of approved photo changes), wording, order, saved plans, favorites, settings and subscriptions.
7. Run the full tests and the type check. Check the big card and the small "Or try" tile at 412x915 and 1280x800 in Light and Dark. Both faces must be whole and sharp; stop with a screenshot if not. Mark any card I can't reach as not verified. Show screenshots and tap-by-tap directions, then save. No publish, merge or Android build.
