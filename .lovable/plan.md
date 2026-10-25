# Activity photo fixes: revised plan

This is a plan only. No code changes, downloads, builds or publishing until you approve.

## Background (from the audit)
- **Built-in ideas** have a fixed photo for each idea. These are set in `src/lib/activity-images.ts` and `src/lib/library/*`.
- **AI-written ideas** get a photo from keywords in the title and first step (`photoFor` in `src/lib/activity-photo.ts`). When no keyword matches, the idea gets its section's default photo; for Sit quiet that is `breathe.jpg`.
- The card and its expanded view use the same photo value, so they can't differ.
- **Why "Hit a driving range" showed under Sit quiet:** it is an AI-written idea. The server overwrites every AI idea's section with the one you picked (`src/lib/adventures.functions.ts:255-261`). Nothing matches "golf", so it got the Sit quiet photo.

## Step 1: Golf / driving range photo
- Add one photo, `src/assets/golf.jpg` (no people), from one of these:
  - Unsplash "Golf balls on a driving range", Unsplash License [1](https://unsplash.com/photos/a-bunch-of-white-balls-sitting-on-the-ground-wwAVm3F0NG0)
  - Pexels "Photo of Golf Balls" by Rene Terp, Pexels License [2](https://www.pexels.com/photo/photo-of-golf-balls-5157880/)
- Both licenses allow free commercial use with no credit required, but not reselling the photo on its own. Before downloading, I will re-check the license on the photo's page.
- Add a golf keyword group (`golf`, `driving range`, `putting`, `tee time`, `mini golf`) ahead of the "drive" group, so "driving range" never gets the car photo and "drive home" never gets the golf photo.

## Step 2: Box breathing photo (shown to you before adding)
I found these candidates, all free under the Unsplash or Pexels license:
- Eduard Delputte, "a man with his hands on his chest" [3](https://unsplash.com/photos/a-man-with-his-hands-on-his-chest-A7s9lt5H9-g)
- Amir Esrafili, black and white, hands on chest [4](https://unsplash.com/photos/a-black-and-white-photo-of-a-woman-with-her-hands-on-her-chest-v68TCczPA2Y)
- Anastasia Shuraeva, hand on chest with eyes closed (Pexels) [5](https://www.pexels.com/photo/a-woman-holding-her-chest-while-eyes-closed-6014743/)

I could not see from search alone whether a face shows in these. Once you approve, I will:
1. Open each candidate and save a preview copy outside the app.
2. Show you the previews alongside the photographer, link and license.
3. Wait for you to pick one.

Your pick then becomes `src/assets/breathing.jpg`, and only the `box-breathe` card changes to it. If none works, I'll keep looking and avoid any photo with a recognizable face. `breathe.jpg` stays on every other calm idea.

## Step 3: Better matching for adventure ideas (existing photos only)
I'll add keywords for the AI adventure list, reusing existing photos:
- kayak, paddleboard, canoe, horseback, zip line, ski, snowboard → `outside.jpg`
- batting cage, go-kart, climbing, trampoline, skate park → `gym.jpg`
- arcade, escape room, laser tag → `bowling.jpg`

No new images for this step. Faith ideas keep the faith photo first, as before.

## Step 4: Off-topic AI ideas (separate approval)
In `adventures.functions.ts`, the server would stop renaming every idea's section to the one you picked:
- If an idea comes back labelled with a different section from the one picked, it is removed from that section's list.
- **Safe fallback:** if that leaves no AI ideas, the screen shows the built-in ideas for that section, as it already does when AI is off or fails. You never get an empty screen.
- Faith ideas keep their current handling.

**What changes:** what the AI is told stays the same and nothing extra is sent to it; only how its answers are filtered changes. Tests will cover four cases:
- an off-topic idea is removed
- on-topic ideas are kept
- if every AI idea is removed, the built-in ideas still show
- Faith is unchanged

## Image format and performance
- New photos are compressed JPGs, about 1024px wide and under 100 KB each, matching the existing photos (no WebP).
- They load only on the screens that use them and are not added to the app's opening screen. No new packages.
- I'll report photo sizes and the app's total download size before and after.

## Tests after approval
- New tests:
  - golf titles get the golf photo
  - "drive home" still gets the car photo
  - `box-breathe` uses the new photo on both its card and its detail view
  - adventure keywords get the right photos
  - Faith priority is unchanged
- Then the full test suite, type check, and a phone-size check in the browser in Light and Dark mode.
- No claims about your Samsung phone, and no publishing.

## Not touched
These stay exactly as they are:
- activity IDs, titles and text
- timers and Take a breather
- navigation
- the celebration photo
- AI consent and privacy notices
- Listen
- Maps and location
- billing and Restore Purchases
- security limits
- analytics
- saved data

## Files
- **Steps 1 and 3:**
  - `src/lib/activity-photo.ts`
  - `src/__tests__/activity-photo.test.ts`
  - `src/assets/golf.jpg`
- **Step 2:**
  - `src/lib/activity-images.ts` (one line)
  - `src/assets/breathing.jpg`
  - one test
- **Step 4:**
  - `src/lib/adventures.functions.ts`
  - a new test

**Rough cost:** about 3–5 messages' worth of credits for everything; I can't see exact prices.

## Approval checklist
1. Golf photo and golf keywords
2. Show box breathing candidates, then add the one you pick
3. Adventure keywords that reuse existing photos
4. Remove off-topic AI ideas, with the built-in ideas as backup
