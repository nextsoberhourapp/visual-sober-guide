# Activity image audit (read-only) — Box breathing and Hit a driving range

Nothing has been changed, generated, downloaded, built or published.

## A. How images are assigned today

There are two paths:

1. **Built-in ideas: a fixed photo for each idea.** Every built-in card has its own `image:` field:
   - older ideas: `src/lib/activity-images.ts`
   - new library: `src/lib/library/shared.ts`, `confidence.ts`, `game-plan.ts`, `animals.ts`
2. **AI-written ideas: a keyword matcher.** `photoFor(title, firstStep, cat)` in `src/lib/activity-photo.ts` checks the title and first step against keyword groups. If no keyword matches, it falls back to the section photo in `categoryImages` (`src/lib/activity-images.ts:667`). For "quiet" that photo is `breathe.jpg`. The matcher is called from `src/routes/pick.tsx:190`, `src/components/MomentResult.tsx:114` and `src/routes/blueprint.tsx:173`.

**Card vs. detail.** In `pick.tsx`, the photo is chosen once per card (`image`) and the same value is used both in the swipe card and in the expanded view (`current.image`, line 278). I found no second lookup that could show a different photo. I have not checked this on screen yet; that check is planned after approval.

## B. Mismatches I confirmed

| ID | Title | Section | Current photo | Problem | Card = detail | Fix |
|---|---|---|---|---|---|---|
| `box-breathe` (`activity-images.ts:97`) | Box breathing | quiet | `breathe.jpg` (man resting by a window, eyes closed) | It shows calm rest, not a breathing exercise. This is borderline: the photo is calm and on-topic, but not specific | Yes | Your call: keep it, or add one photo that clearly shows a breathing exercise (item 2) |
| AI idea (its title is its ID) | Hit a driving range | quiet (assigned by the server) | `breathe.jpg` (section fallback) | No keyword matches "golf" or "driving range", so it gets the quiet section's photo | Yes | Add a golf keyword group plus one golf photo (item 1) |

**Same root cause, wider reach.** Any AI-written idea without a keyword match shows its section's default photo. So other AI ideas (batting cages, kayaking, go-karts and so on) can hit the same mismatch. The matcher covers `game`, `drive`, `gym` and others, but not the adventure list in `src/lib/adventures.functions.ts:126`.

**Built-in sweep.** Every built-in photo in the files above maps to a related scene: walking, stretching, coffee, art, the people/bowling photo, the gym photo, and so on. Several "quiet" home tasks reuse `stretch.jpg` or `art.jpg`, for example:
- `q-tidy-one` (tidy one surface): stretch photo
- `q-puzzle` (puzzle): art photo

These are loose fits but not wrong, so I'm not flagging them. Shared photos are left alone.

## C. Proposed corrections

| # | Target | Now | Proposed | Reuse existing? |
|---|---|---|---|---|
| 1 | AI ideas mentioning golf, driving range, tee or putting | breathe.jpg (fallback) | new `golf` photo through a new keyword group in `activity-photo.ts` | No golf photo exists in the project |
| 2 | `box-breathe` (optional) | breathe.jpg | new `breathing` photo, or keep the current one | `stretch.jpg` and `outside.jpg` are worse fits |
| 3 | Optional: broader adventure keywords (kayak, karts, batting cages, climbing) | section fallback | Reuse existing photos where they fit (e.g. `outside`, `gym`); no new images | Yes |

## D. Licensing for new images

The candidates below are free photos for commercial use, credit not required. Each must be re-confirmed on its page before download.
- **Golf:** "Golf balls on a driving range" on Unsplash, `https://unsplash.com/photos/a-bunch-of-white-balls-sitting-on-the-ground-wwAVm3F0NG0`, under the Unsplash License [1](https://unsplash.com/photos/a-bunch-of-white-balls-sitting-on-the-ground-wwAVm3F0NG0). The photographer's name was not shown in my search and will be confirmed on the page. There are no people in it, so no model-release concern. Alternative: Pexels "Photo of Golf Balls" by Rene Terp, `https://www.pexels.com/photo/photo-of-golf-balls-5157880/`, under the Pexels License [5](https://www.pexels.com/photo/photo-of-golf-balls-5157880/). It also has no people. Proposed file name: `src/assets/golf.jpg`.
- **Breathing (only if item 2 is approved):** I haven't picked a candidate yet. I would find an Unsplash or Pexels photo with no visible face (for example, hands resting on the chest or belly), confirm its license and come back to you before downloading. Proposed file name: `src/assets/breathing.jpg`.
- I will skip any Unsplash+ premium image, because it isn't free.

**Two conflicts with your rules, for you to decide:**
- **File format.** Existing photos are compressed JPGs, not WebP. Matching what the project already does means using JPG at about 1024px wide and under 100 KB. Ask if you want WebP for the new photos only.
- **AI-made photos.** Most existing photos appear to be AI-generated (earlier plans show they were made with the image tool). The new photos would be licensed stock photos, so they may look slightly different in style.

## E. Why "Hit a driving range" shows under Sit quiet

This is not a built-in idea. It is AI-written:
1. When you pick a section, the app asks the AI for ideas "in that lane" (`adventures.functions.ts:166`). The AI is also given an adventure list that includes "driving range" (line 126).
2. The server then **forces every returned idea's section to the one you chose** (`adventures.functions.ts:255-261`). So an off-topic AI idea is labelled "quiet" no matter what it is.
3. Your profile, filters and the active-movement rule are not the cause.

This is not intentional behavior. It is the AI drifting off-topic, then the section being overwritten.

The fix lives in the AI logic, which you placed out of scope, so I'm proposing it separately (item 4). It would keep, or drop, ideas whose own section doesn't match the one you chose. This changes which AI ideas show, so it needs its own approval.

## F. Performance and regression risks

- Each photo loads only on the screen that uses it. Adding `golf.jpg` adds one file of about 60–100 KB, and only the pick, check-in result and blueprint screens load it; the app's opening screen does not. The main bundle grows by a few bytes, for the keyword list.
- **Risk to keyword order:** "drive" already maps to the driving photo. The golf group must be checked before the drive group, and must not catch "drive home". Tests will cover this.
- **Faith rules:** Faith ideas keep the faith photo first; the golf rule doesn't apply to Faith ideas.
- **Existing tests:** `activity-photo.test.ts` and `library.test.ts` must still pass.

## G. Scope

- **Items 1 and 3:**
  - `src/lib/activity-photo.ts` (keyword groups)
  - `src/__tests__/activity-photo.test.ts`
  - plus `src/assets/golf.jpg` for item 1
- **Item 2:** `src/lib/activity-images.ts` (one `image:` line), the new `src/assets/breathing.jpg` and one test.
- **Item 4 (separate approval):** `src/lib/adventures.functions.ts` and a test.
- **Rough cost:** items 1–3 would take about 2–4 messages' worth of credits; item 4 about 1–2 more. This is an estimate; I can't see exact prices.

## H. Approval checklist

1. Add a golf keyword group plus one licensed golf photo (`golf.jpg`) for AI ideas about a driving range or golf.
2. Replace the photo for `box-breathe` with one licensed photo showing a breathing exercise, no face (or reject this to keep the current photo).
3. Add keywords for other adventure activities, reusing existing photos only.
4. (Separate, AI logic) Stop relabelling off-topic AI ideas under the section you chose; drop them instead.
5. File format: JPG to match the project (default), or WebP for the new files.

**After approval:**
- Run the full test suite and type check.
- Check Light and Dark mode at phone size in the browser.
- Report sizes before and after.
- No publishing.
