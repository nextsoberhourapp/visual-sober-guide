# Browser verification only: AI choice sheet on first use

No code changes, no packages, no publish. Uses the sandbox's existing Python Playwright against the local preview, with a fresh browser (empty storage, so the AI choice is unanswered) for each screen and each answer.

## Screens
Faith & Quiet, Animals, Dating & Confidence, Moment, Pick, Blueprint / date-night plan, Game Plan, Guide.

## For each screen, two fresh runs
Run A (Use AI ideas) and Run B (Use built-in ideas):
1. Go to the screen and take the steps that first ask for AI.
2. Confirm the AI choice sheet is visible (screenshot).
3. Confirm it is not stuck on a loading state without the sheet.
4. While the sheet is open, record network traffic and confirm no AI server request has gone out.
5. Run A: tap "Use AI ideas" and confirm one AI request goes out and the flow continues (results or the normal unavailable state).
6. Run B: tap "Use built-in ideas" and confirm no AI request goes out and the screen is still usable (built-in ideas or the neutral AI-off state, back/home work).

Location prompts are denied in the browser, so Maps never runs. Network checks only look at the app's AI server calls.

## Faith & Quiet, original path
Choose a tradition, choose an activity or intent, and confirm the sheet appears instead of an endless "Finding something for you…".

## Report
PASS/FAIL per screen for checks 1-5, with what was seen. A failure is reported only and not fixed. Stop after the report.
