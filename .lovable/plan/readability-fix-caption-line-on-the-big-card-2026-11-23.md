# Readability fix: caption line on the big card

## Start
- Git HEAD right now: bbf4e05. I'll record it again when building starts.

## What I found
- The title has no color of its own, so it uses the card's text color.
- The caption is set to the gray `text-muted-foreground`, which is why it looks faint.
- The soft text shadow already exists in `src/styles.css`. It is applied to the whole text block at the bottom of any photo card with a dark fade, so the caption already gets it.
- So once the gray is removed, the caption has the same color as the title and the same soft shadow. No new style is needed.

## Change exactly (one line, one file)
- `src/routes/pick.tsx` line 329:
  - Before: `className="mt-0.5 animate-rise-in text-xs text-muted-foreground"`
  - After: `className="mt-0.5 animate-rise-in text-xs"`
- Size (`text-xs`), position (`mt-0.5`), wording and the rise-in animation (with its 70ms delay) stay the same.
- `src/styles.css` is not changed.

## Test
- Add ONE new test file, `src/__tests__/pick-caption.test.ts`. It reads `pick.tsx` and checks that the paragraph showing `{current.caption}` does not use `text-muted-foreground` and still uses `text-xs` and `animate-rise-in`.
- No other test is edited, deleted or weakened.

## Must not change
- Any photo, the dark fade, the title, the WhyChip tags, buttons or layout.
- `src/components/visual.tsx` and every other screen, including Animal lovers, Game Plan and Drink ideas.
- `src/lib/activity-photo.ts`, wording, order, saved plans, favorites, settings and subscriptions.
- If anything else needs a change, or anything unexpected happens, I'll stop and ask.

## Verify and report
- Full test suite and type check.
- Phone-size Preview (412×915), Light and Dark, on "Find me something to do":
  - "Do a puzzle" (Sit quiet)
  - one darker photo card
  - one teal card
- I'll also measure the caption's color to confirm it matches the title.
- Report start and end commits, every file changed, tests passed/failed/skipped, type check result, and anything NOT VERIFIED.
- Preview only. No publishing or merging. The Android location branch is not touched. Then I'll stop and wait for your review.
