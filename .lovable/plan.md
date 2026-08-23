# Lightweight analytics for timer encouraging messages

## Goal
Learn which encouraging message works best: how often each message is shown, how often the person finishes that timer, and what they tap next. Anonymous, no names, no personal details. Results visible on the existing owner-only admin page.

## What gets recorded

Each timer start creates one anonymous event row:
- the exact message text shown
- the activity title it was matched to (if any)
- the chosen minutes
- a random session id (generated per timer start, not tied to any person)

Then one of these follow-ups updates that same row:
- finished the timer (reached 0:00)
- what they tapped on the celebration screen: KEEP GOING, SOMETHING DIFFERENT, or I'M GOOD FOR NOW
- left early (changed activity or navigated away without finishing)

Nothing else is sent. No profile, no name, no location, no chat text.

## Owner view

The existing `/admin` page (already password-protected with the owner session) gets a new "Message analytics" section:
- a table of each message with: times shown, times finished, completion rate, and the split of next-action taps
- a total row and a "last 30 days" scope
- sorted by completion rate so the strongest messages are obvious

## Technical notes

Database migration adds `public.message_events`:
- `id uuid pk`, `session_id uuid`, `message text`, `activity text`, `minutes int`, `shown_at timestamptz default now()`, `completed boolean default false`, `completed_at timestamptz`, `next_action text` (nullable, one of keep_going / something_different / done)
- GRANTs: `service_role` full access only; no anon/authenticated grants
- RLS enabled with no public policies — all writes and reads go through server functions using the admin client

New `src/lib/analytics.functions.ts`:
- `logMessageShown({ message, activity, minutes, sessionId })` — insert
- `logMessageOutcome({ sessionId, completed, nextAction })` — update by session id
- `getMessageStats()` — owner-only (reuses the same `requireOwner` session check as `beta.functions.ts`), returns aggregated rows
- All input validated and length-capped; failures are swallowed client-side so analytics can never break the timer

Client wiring (no visual change to the timer):
- `src/routes/hour.tsx` — generate a session id when the message is picked, fire `logMessageShown` once, pass the session id through to `/win` in the search params, and fire an "abandoned" outcome if the user changes time or leaves before 0:00
- `src/routes/win.tsx` — accept the optional session id, mark completed on arrival, and record which of the three buttons was tapped
- `src/routes/admin.tsx` — new stats section fed by `getMessageStats()`

## Out of scope
- No third-party analytics, no tracking scripts, no cookies
- No changes to timer logic, message wording, layout, or any other screen
- Nothing user-facing is added — the stats are owner-only
