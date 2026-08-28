# Small-issue audit and fix pass

I opened all 31 screens at phone size (390x844) and recorded errors, content and links. Result: every screen opens, no dead routes, no empty click handlers, no placeholder links. One real defect showed up, plus a short list of things still to measure.

## Confirmed issue to fix

**Timer screen throws a hydration error.** `/hour` logs "Hydration failed because the server rendered text didn't match the client." Cause is confirmed: the encouraging message is chosen with a random pick that runs on the server and again in the browser, producing two different lines. React then throws away and re-renders that part of the screen — a visible flicker on the timer screen and a red error in the console (which also shows up in crash reporting on Google Play builds).

Fix: pick the message once in the browser after the screen mounts, keeping the first paint stable. Same messages, same rotation behaviour, same design.

## Then measure, and fix only what the measurement confirms

Nothing below gets changed unless a measurement proves a problem:

1. **Duplicate/blocking requests** — record every network call on a cold open of the main screens (home, moment, pick, hour, blueprint, nearby, profile), plus a repeat open. Fix only calls that fire twice for the same thing, or that block the first paint.
2. **Oversized images** — the largest assets are 100-182 KB JPEGs (`outside.jpg` 182 KB, `dogpark.jpg`, `workdinner.jpg`, `faith.jpg`, `art.jpg`). If any of these are shown in small cards, re-encode the file at the same visual quality. No image swaps, no layout change.
3. **Wording** — a read-through for misspellings, repeated lines on the same screen, and confusing instructions. Only clearly broken lines get touched.
4. **Image/label mismatches** — check each card image against its title. Replace only clear mismatches.
5. **Small layout problems at 390px** — crowding, misaligned buttons, text that wraps badly. Spacing-only fixes.

## Not touched (reported instead if anything turns up)

Navigation, app structure, AI logic, voice, profiles, database, subscriptions/payments, permissions, privacy and legal text, safety features, medical disclaimers, Capacitor/Codemagic and package settings.

## Verification

Re-run the full 31-screen phone pass: every screen opens, console clean, buttons respond, images match labels, layout clean at 390px, and the timer -> celebration, pick, blueprint and voice flows still work.

## Technical note

`messageFor()` in `src/lib/timer-messages.ts` uses `Math.random()` and is called during render in `src/routes/hour.tsx`. The fix moves the selection into a mount effect in the route component; the library stays as-is.
