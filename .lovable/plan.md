# Activity photo fixes: final plan for items 1–3 (item 4 is a separate proposal)

Nothing gets built until you give final approval. Nothing is published; the target date is still November 1, 2026.

## Item 1: Golf / driving range photo (approved direction)

**Before downloading:**
- Open the photo's page and record the exact link, the photographer and the license wording.
- First choice: Unsplash "Golf balls on a driving range" (wwAVm3F0NG0). Backup: Pexels "Photo of Golf Balls" by Rene Terp (5157880).
- If the page doesn't clearly allow commercial use, or the photo is a paid premium one, I stop and report back.

**Changes:**
- `src/assets/golf.jpg` (new): JPG about 1024px wide, under 100 KB, no people.
- `src/lib/activity-photo.ts`: add an import for the golf photo, and one new keyword group placed **before** the "drive" group:
  `{ photo: golf, words: ["golf", "driving range", "putting green", "tee time", "mini golf"] }`
- `src/__tests__/activity-photo.test.ts`: add these checks:
  - "Hit a driving range" gets the golf photo
  - "Mini golf night" gets the golf photo
  - "Drive somewhere with a view" still gets the car photo
  - a Faith idea such as "Pray on the driving range" still gets the faith photo

**Unchanged:** the built-in "Mini golf" card (`s-mini-golf`) keeps its current photo of people together; only AI-written ideas use the keyword matcher.

## Item 2: Box breathing photo (needs your pick first)

**What I'll do:**
- Open the candidates (Delputte, Esrafili and Shuraeva hands-on-chest photos, plus more if needed).
- Save previews only to a temporary folder outside the app.
- Show you each one with the photographer, link and the license I checked, then wait.

The app photo stays the same until you approve a candidate. After you do, the only changes would be:
- the new file `src/assets/breathing.jpg`
- one `image:` line for `box-breathe` in `src/lib/activity-images.ts`
- one test

## Item 3: Adventure keywords (existing photos only)

**Changes:**
- `src/lib/activity-photo.ts`: three new keyword groups, placed before the general "outside" and "gym" groups:
  - kayak, canoe, paddleboard, horseback, zip line, ski, snowboard → existing `outside.jpg`
  - batting cage, go-kart, climbing wall, rock climbing, trampoline, skate park → existing `gym.jpg`
  - arcade, escape room, laser tag → existing `bowling.jpg`
- `src/__tests__/activity-photo.test.ts`: one check for each group, plus re-running all the existing checks.

No other photo changes, and no image files are added.

## Item 4: Off-topic AI ideas (proposal only, not to be built yet)

**Today:** the server relabels every AI idea with the section you picked (`src/lib/adventures.functions.ts:255-261`). An off-topic idea such as golf then shows under Sit quiet.

**Proposed:**
1. Keep the section the AI itself gave each idea instead of overwriting it.
2. On the pick screen, show only AI ideas whose section matches the one you picked. The rest are dropped quietly.
3. **Backup:** built-in ideas for that section already appear after the AI ideas. If every AI idea is dropped, you see only built-in ideas, the same as when AI is off or fails, so the screen is never empty.
4. Faith keeps its current handling.

**What stays the same:**
- what the AI is told
- what is sent to it
- consent
- the limits on how often it can be used
- how the backup ideas are ranked

**Files:**
- `src/lib/adventures.functions.ts`
- `src/routes/pick.tsx` (the filter)
- one new test covering: off-topic dropped, on-topic kept, all dropped still shows built-in ideas, Faith unchanged

This waits for your separate approval.

## Performance

- The golf photo loads only on the pick, check-in result and blueprint screens, not on the first screen you see when the app opens. No new packages.
- I'll report photo sizes and the app's total download size before and after.

## After building (items 1 and 3)

- Full test suite and type check.
- Phone-size browser check in Light and Dark mode: a driving range idea shows the golf photo, and other photos are unchanged.
- I won't claim results from your Samsung phone, and I won't publish.

## Not touched

These stay exactly as they are:
- activity IDs, titles and text
- timers and Take a breather
- navigation
- the celebration photo and other approved photos
- AI logic and consent
- privacy notices
- Listen
- Maps and location
- billing and Restore Purchases
- security
- analytics
- saved data
