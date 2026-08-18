# Phone check: menu buttons land on the right pages

Run the app at phone size (390x844) and tap through each requested entry point, confirming the correct page loads, the header/back button works, and no errors appear.

## What gets tested

| Button | Where it lives | Expected page |
| --- | --- | --- |
| Support | Bottom nav "Support" | Support page (people, safe ride, meetings) |
| Nearby | Home "Near me" tile | Nearby sober spots page |
| Spiritual | Home "Faith & quiet" card | Faith page |
| Sober Stories | Home "Real sober stories" | Stories page |
| Settings | Bottom nav "You" | Profile / You page |

Also checked while there: the other three bottom-nav tabs (Now, Do), the back button on each landed page, and the browser console for errors.

## How it runs

Automated phone-sized browser pass: tap each control by its visible label, record the resulting URL and a screenshot, then go back and continue. Reported as a pass/fail list.

## If something is broken

Fix only what fails to land correctly (wrong destination, dead tap, missing page). No redesign, no wording or layout changes.

## Note

There is no menu item literally named "Nearby", "Spiritual", "Sober Stories" or "Settings" — those live as home-screen cards ("Near me", "Faith & quiet", "Real sober stories") and the "You" tab. The test targets those. Tell me if you meant a different menu.
