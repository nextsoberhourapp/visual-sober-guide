# Verify the five exits from "I can handle this"

Read-only check on a phone-sized viewport (390x844). No code changes unless something is broken.

## What gets tested

Walk the check-in journey (Intro > Feeling > Stakes > Control check), then tap each action row and confirm the destination screen loads with real content and a working back button.

| Row | Expected screen |
|---|---|
| Give me something to do | Activity picker, matched to the mood chosen earlier |
| Text / call someone | Support screen (contacts, call/text actions) |
| Find a meeting | Support screen scrolled to the meetings block |
| Help me get out of here | Exit screen |
| I'm good for now | Home |

Also confirms the companion link at the bottom still opens the AI companion.

## How

A scripted phone-sized browser pass: for each row, run the journey from the start, tap the row, capture the final URL, a screenshot, and any console errors. Report a pass/fail line per row.

## If something is broken

Fix only the broken link or destination behavior, then re-run that row to confirm. No visual or content redesign.
