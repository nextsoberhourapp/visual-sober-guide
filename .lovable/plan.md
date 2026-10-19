# Diagnosis: "FIRST MOVE" / "START THIS" screen is not Picked For You

## Findings
1. The exact strings live only in `src/components/MomentResult.tsx` (line 217 "FIRST MOVE", line 240 "START THIS"). They do not exist in `src/routes/pick.tsx`.
2. `MomentResult` is rendered only by `src/routes/moment.tsx` (lazy import, line 41; rendered line 250) — the "Help me right now" check-in flow (where are you / urge / trigger questions), URL `/moment`. It has no progress dots, no "N of M" row, and no scenic button, which matches the screenshot exactly. No other Picked For You version exists; `/pick` is the only one.
3. Not an old build: there is no `dist` or `.output` folder serving stale files, and the preview runs the live source. The screenshot is simply a different screen (`/moment`), which can show a scenic-drive idea from the same AI suggestions.

## Smallest next step (no code changes)
- On the phone preview, open Picked For You from its own button (address ends in `/pick`), set time to 30 min, tap SOMETHING DIFFERENT until "Drive somewhere with a view" appears. The progress row and FIND A VIEW NEAR ME should show above OR TRY.
- If you want the scenic button on the `/moment` result card too, that is a separate change to `MomentResult.tsx` — to be planned only when you ask.
