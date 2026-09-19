# Privacy audit: AI activity requests

## Goal
Give a plain-English, code-backed answer about what Next Sober Hour sends when someone asks AI for an activity, what stays on the device, what the app stores on its servers, and whether the “Your privacy” screen is accurate.

## Audit scope
- Trace every activity-suggestion request from the screen to the AI service.
- List the exact categories of information included, specifically checking name, photo, triggers, contacts, location, preferences, past likes/rejections, faith choices, mood, and urge context.
- Separate three different destinations clearly:
  1. information kept in the phone’s app storage,
  2. information sent temporarily through Next Sober Hour’s server to the AI or maps service,
  3. information intentionally written to the app’s database.
- Check local caching, nearby-place searches, voice requests, and anonymous timer-message analytics where they affect claims made on the privacy pages.
- Compare each relevant “Your privacy” and public Privacy Policy statement with the current code and label it accurate, incomplete, or inaccurate.
- State any limits that source code cannot prove, such as an outside service’s own retention practices.

## Deliverable
A plain-English findings report with direct answers, a concise list of discrepancies, and source references. No app, privacy text, database, or configuration changes.
