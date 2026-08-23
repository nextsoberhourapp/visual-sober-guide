# Pass activity context from the remaining timer start points

Seven places start the hour timer without telling it what the person is doing, so they always get a generic line. Each one gets a short, plain context label so the timer message fits the moment.

## What changes

| Start point | Context passed to the timer |
|---|---|
| Triggers — "Ride it out for 15 minutes" | Ride out the craving |
| Game day — start the hour | Game day |
| Stories — "Start my own hour" | My own hour |
| Proof / progress — start hour | Quiet hour |
| Confidence — start hour | Stay steady |
| Flex — start hour | Sober flex |
| I Need to Leave — "Start hour" | Leave the situation |

These labels are only used to choose the encouraging message; nothing is shown on screen and no layout, wording, or button changes.

## Technical notes

- Add `a: "<label>"` to the existing `search` object on the `/hour` link in `src/routes/triggers.tsx`, `gameday.tsx`, `stories.tsx`, `progress.tsx`, `confidence.tsx`, `flex.tsx`, and `leave.tsx` (keeping each one's current `m` value, defaulting where none is set).
- `src/lib/timer-messages.ts`: ensure the new labels match keyword buckets — "craving" and "quiet"/"steady" already map to calm; add "game day"/"flex" to the social/active buckets and "leave" to calm so no label falls through to random.
- Verify with a Playwright pass that each of the seven paths lands on `/hour` with the right `a` value and a fitting message.

## Out of scope
No changes to timer logic, layout, analytics, or message wording.
