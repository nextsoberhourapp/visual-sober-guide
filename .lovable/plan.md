# Refresh the Active Timer Encouraging Message

## Goal
Replace the single hardcoded encouraging message on the `/hour` timer screen with a rotating pool of short, positive, adult messages. Pick one message each time the timer starts, and match it to the selected activity when possible. Keep the existing Listen/voice feature working and change nothing else about the timer, layout, or design.

## What we will change

### 1. New message helper — `src/lib/timer-messages.ts`
Create a small module that exports:
- A pool of ~12 short encouraging messages (e.g., "You chose something different. Keep going.", "One small move at a time. You're doing it.", "Stay with this moment.", etc.).
- A function `messageFor(activity?: string)` that returns one message.
  - If an activity title is provided, lightly bias the choice toward messages that fit keywords in the title (walk/move, breathe/calm, friend/people, create/art, music, game, outside, quiet, etc.).
  - Otherwise pick a random message from the pool.
  - Every message stays short, natural, encouraging, and non-preachy.

### 2. Timer screen — `src/routes/hour.tsx`
- Accept an optional search parameter `a` (activity title string, default empty) alongside the existing `m` parameter.
- Replace the hardcoded `VoiceBar` text with `messageFor(a)`.
- Preserve the `a` parameter when the user changes time mid-session so the message stays tied to the current activity.
- Leave the timer logic, progress bar, layout, buttons, and celebration redirect exactly as they are.

### 3. Pass the activity title from the main entry points
Update the navigation into `/hour` to include the selected activity title in the `a` parameter:
- `src/routes/pick.tsx` — pass `current.title` when the user taps "TRY THIS".
- `src/components/MomentResult.tsx` — pass `current.title` when the user taps "START THIS".
- `src/routes/animals.tsx` — pass `current.title` when the user taps "TRY THIS".
- `src/routes/game-plan.tsx` — pass `p.title` when the user taps "DO THIS ONE".
- `src/routes/mocktails.tsx` — pass the selected drink/recipe title when the user taps to start the timer.

Entry points that do not have a clear selected activity title (e.g., the spiritual flow in `faith.tsx`) will simply fall back to a random encouraging message.

### 4. Voice/listen feature
No changes to `VoiceBar.tsx`. It already receives its text as a prop, so it will continue to read aloud whichever message `messageFor` returns.

## Out of scope
- No new buttons, sections, animations, or visual changes.
- No changes to timer logic, countdown behavior, time options, or the auto-redirect to `/win`.
- No changes to the celebration screen, activity generation, profile, or any other route.
