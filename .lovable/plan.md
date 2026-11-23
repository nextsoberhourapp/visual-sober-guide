# Wording fix: "Go bowling" caption

## Start
- Git HEAD right now: 6882695. I'll record it again when building starts.

## Change exactly
- `src/lib/activity-images.ts` line 218, id "bowling":
  - Before: "60 min · loud, easy, alcohol-optional"
  - After: "60 min · loud, easy, fun with friends"
- This is the only caption in the built-in ideas that contains "alcohol", so no other wording needs to change.

## Test
- Add ONE new test to `src/__tests__/batch-e-pictures.test.ts` that checks:
  - the "bowling" caption is exactly "60 min · loud, easy, fun with friends"
  - no caption in the built-in ideas contains the word "alcohol" (upper or lower case)
- No other test file is edited, and no test is deleted or weakened.
- The banned-words tests in `src/__tests__/library.test.ts` must still pass unchanged.

## Must not change
- The "Go bowling" photo, title, ID, minutes and category.
- The drink server lines on the Drink ideas page (for example "No alcohol, please.").
- `src/lib/activity-photo.ts` and its keyword rules.
- All other wording, photos, order, saved plans, favorites, settings and subscriptions.
- If anything else needs a change, or anything unexpected happens, I'll stop and ask.

## Verify and report
- Full test suite and type check.
- Phone-size Preview (412×915), Light and Dark: "Find me something to do" > "Be around people", showing "Go bowling" with the new line.
- Report start and end commits, every file changed, tests passed/failed/skipped, type check result, and anything NOT VERIFIED.
- Preview only. No publishing or merging. The Android location branch is not touched. Then I'll stop and wait for your review.
