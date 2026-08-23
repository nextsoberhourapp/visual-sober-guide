# Test the rotating timer messages from every start point

## Goal
Confirm that starting a timer from each entry point lands on `/hour` with the correct activity context, and that the encouraging message matches that activity. No feature changes — this is a verification pass, with fixes only if something is genuinely wrong.

## What gets tested

An automated browser run walks these paths and records the URL and the on-screen message:

1. `/pick` — TRY THIS on the main card
2. `/moment` — START THIS on the result card
3. `/animals` — TRY THIS
4. `/faith` — continue out of the spiritual flow
5. `/game-plan` — DO THIS ONE
6. `/mocktails` — start the drink timer

For each one we check:
- the timer URL carries an activity value (`a`) that matches the card the user tapped
- the message shown fits that activity type (movement, calm, social, creative, drink, outdoors)
- the message stays the same while the timer runs, and the Listen button reads that same message
- changing the time mid-timer keeps the same activity context

## Also checked

A second pass runs each entry point a few times to confirm the message actually rotates instead of repeating the same line.

## Known gaps to report

Several other buttons also start the timer without passing an activity: Triggers, Game day, Stories, Proof, Confidence, Flex, and I Need to Leave. Those fall back to a generic message. The test will confirm the fallback looks right, and the report will list them so you can decide whether any should pass an activity too.

## Technical notes

- Playwright script under `/tmp/browser/timer-messages/` against the local dev server; reads the `a` search param and the VoiceBar text on `/hour`.
- Cross-references the tag matching in `src/lib/timer-messages.ts` to judge whether the chosen message is an appropriate match.
- If a path passes no activity or the wrong title, the fix is limited to that one navigation call.

## Out of scope
- No changes to timer logic, layout, message wording, or the analytics logging.
