# Re-check the "I can handle this" flow on a phone

Read-only verification at 390x844. No code changes unless something is broken.

## What gets checked

1. Open `/myself`, confirm the counter reads "1 of 5" and "4 steps left".
2. Tap LET'S GO, pick a feeling, pick stakes, CONTINUE, PROTECT MY NEXT HOUR — confirm the counter steps 2 of 5, 3 of 5, 4 of 5, 5 of 5 and the label ends on "Last step".
3. Confirm the back arrow steps backward through the answers and leaves the flow from step 1.
4. From the final screen, tap each exit and confirm the destination:

| Row | Expected |
|---|---|
| Give me something to do | `/pick` with the mood's category |
| Text / call someone | `/support` |
| Find a meeting | `/support?to=meetings`, scrolled to the meetings block |
| Help me get out of here | `/leave` |
| I'm good for now | Home |
| Just talk it out | `/companion` |

## How

One scripted phone-sized browser pass per exit, restarting the flow each time, capturing final URL, screenshot, and console errors. Report a pass/fail line per item.

## If something is broken

Fix only the broken counter value or link behavior in `src/routes/myself.tsx`, then re-run that item. No visual or content redesign.
