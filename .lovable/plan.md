# Moment Flow: Scenic and Time Safety to Match Picked For You

Goal: the "Help me right now" result card (`/moment`) stops showing too-long ideas, never shows a scenic drive under 30 minutes, and never tells someone to start driving before they pick a place. It works the same way as Picked For You and uses the same rules.

## What changes

### 1. Time fit (`src/components/MomentResult.tsx`)
- AI cards keep their real `a.minutes` on the card. Built-in cards keep `s.minutes`.
- AI cards: every one must have `a.minutes <= minutes`, planAhead cards included, so over-time planAhead ideas are left out of /moment. Scenic AI cards must also pass `scenicFits(a.minutes, minutes)`, so a fake short duration can't get past the 30-minute minimum. planAhead stays in the AI schema and the "Plan this soon" caption for ideas that still fit. This applies only to /moment; /pick's planAhead behavior is unchanged.
- Built-in fallback: `rankedFor(profile).filter((s) => fitsBuiltIn(s, minutes))`, where `minutes` is the time the user chose in the check-in.

### 2. Scenic handoff
- When `isScenicDrive(current)`: show **FIND A VIEW NEAR ME** (MapPin icon) in place of START THIS. It does `navigate({ to: "/nearby", search: { k: "scenic" } })`, with no `markLiked` and no card text.
- After that, the existing scenic Nearby flow handles START MY 30/60 MIN and the "Scenic drive" label. No second timer is built.

### 3. FIRST MOVE safety
- Scenic card (AI or built-in): the FIRST MOVE box always shows `SCENIC_GUARD_STEP` = "Pick your destination or route first. Need a place? Tap FIND A VIEW NEAR ME below." Built-in scenic cards get this box too, even without a firstStep.
- Non-scenic AI card where `isCarDriveStep(firstStep)` is true: FIRST MOVE shows the existing `CAR_GUARD_STEP`. **FIND A PLACE NEAR ME** replaces START THIS and opens plain `/nearby`, with no search params and no `markLiked`.
- LISTEN reads the same safe text that's on screen, so it never reads out the original driving instruction.
- Every other card: START THIS works exactly as today (`markLiked`, then `/hour` with `m` and the title).

### 4. Truthful time display
MomentResult has no "Fits N min" chip. Every /moment card now fits the chosen time, so "Your {minutes} min adventure" stays exactly as it is. No special over-time branch.

### 5. Shared helpers (no behavior change to `/pick`)
- Move `fitsBuiltIn` and `CAR_GUARD_STEP` out of `src/routes/pick.tsx` into `src/lib/scenic.ts`, and add `SCENIC_GUARD_STEP` there. `pick.tsx` imports and re-exports them, so its current tests and behavior stay identical.

## Unchanged
Spiritual flow, SOMETHING DIFFERENT, SURPRISE ME, the OR TRY cards, the check-in questions, AI consent, AI request contents, the query key, Nearby/Maps logic, billing, privacy, the database, packages and native files. Nothing is published.

## Tests (new `src/__tests__/moment-scenic.test.tsx`, plus small additions to `scenic-drive.test.ts`)
- No built-in card shown in /moment is longer than the chosen time (5, 10, 15, 20, 30, 60).
- No scenic card appears below 30 min, built-in or AI. An AI card claiming 10 min for a sunset drive at 10 min is dropped.
- A scenic card renders FIND A VIEW NEAR ME and no START THIS. Tapping it navigates to `{ to: "/nearby", search: { k: "scenic" } }` and doesn't call markLiked.
- Scenic FIRST MOVE shows the guard text, not the AI driving text.
- A non-scenic "Drive to the lake" AI card shows CAR_GUARD_STEP and FIND A PLACE NEAR ME, goes to `/nearby` with no search, and doesn't call markLiked.
- The FIND A VIEW NEAR ME and FIND A PLACE NEAR ME navigation calls contain no card title, firstStep or why text. (START THIS is unchanged and still passes the title to /hour.)
- An ordinary card still shows START THIS, calls markLiked, and goes to `/hour` with `m` and the title.
- At 10 min, /moment drops a 45-minute planAhead AI card.
- An in-time planAhead AI card stays and keeps its "Plan this soon" caption.
- /pick planAhead behavior is unchanged (an over-time planAhead AI card still shows there, with no time chip).
- All existing `/pick` tests still pass unchanged. Then run the full suite and the type check.

## Files changed
- `src/components/MomentResult.tsx`
- `src/lib/scenic.ts`
- `src/routes/pick.tsx` (import/re-export only)
- `src/__tests__/moment-scenic.test.tsx` (new)
- `src/__tests__/scenic-drive.test.ts` (shared helper checks)
