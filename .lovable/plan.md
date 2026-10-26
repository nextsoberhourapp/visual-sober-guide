# Activity screen swipe — findings and proposed fix

## Findings (read-only)
1. **Swiping was never built.** The big activity photo on the Do screens has no swipe or touch code. It is a still picture, not a carousel, so a swipe does nothing on any phone. Nothing is broken on Samsung specifically.
2. **Nothing is blocking it.** No overlay, touch handler or scrolling setting is in the way. There is just no swipe action to block.
3. **How you move between the 7 ideas today:**
   - **SOMETHING DIFFERENT** skips this idea (it is remembered as skipped) and shows the next one.
   - **SURPRISE ME** jumps to a random idea you haven't seen yet.
   - The **small photo tiles** under the counter jump straight to that idea.
4. **The dots can't be tapped.** They and the "1 of 7" counter only show where you are. The thin bar on top of the photo does the same.

## Why it feels broken
Dots plus "1 of 7" look like a swipeable carousel, so swiping feels natural. The app works as built, but it looks like you should be able to swipe.

## Smallest safe fix (needs your approval)
Add swipe to the activity photo on the Do screens only:
- Swipe left: next idea. Swipe right: previous idea.
- A swipe **does not** count as a skip. Only SOMETHING DIFFERENT skips.
- Only clearly sideways swipes count, so scrolling up and down still works.
- No new packages. Buttons, dots, skip and like, and timers stay the same.
- Add a small test: swipe left moves forward, swipe right moves back, and an up-and-down scroll does nothing.

**Optional instead:** make the dots tappable too, or remove them so the screen doesn't suggest swiping. Tell me if you want either one.

## Technical details
- File: `src/routes/pick.tsx` (photo section near line 290, dots at lines 332–347).
- Use plain pointer events on the photo `<section>`, set `touch-action: pan-y`, and treat a move as a swipe at about 50px sideways when sideways movement is larger than up-and-down. Call `setI` with wrap-around. Do not call `markRejected`.
- The Check-in result screen (`MomentResult.tsx`) has no dots, so it is out of scope unless you ask.
- Nothing published.
