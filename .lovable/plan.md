# Re-test the check-in flow on a cold, slow-4G phone

Measurement first. Code changes only if the 1-second target fails.

## What gets measured

Cold first open (no cache) of the check-in screen on a phone-sized viewport (390x844), network throttled to slow 4G (~1.6 Mbps down, 150 ms latency), against a production build — not the dev server.

Two cases, since "the 4 choices" can mean either:

1. Cold open of `/moment` — the four time-and-place choices on the first question.
2. Cold open of `/moment?m=15` stepped to "How do you want us to help?" — GENTLE, STRAIGHT TALK, SPIRITUAL, KEEP ME DISTRACTED.

For each, record:
- time from navigation start to first paint
- time until a choice actually responds to a tap (real click, not just painted)
- number and size of requests before that first successful tap
- any blank or frozen frame in between

## Pass criteria

All four choices visible, hydrated and responding to a tap within 1 second of the page becoming visible, with no blank or frozen screen.

## If it fails

Fix only what blocks the first tap, in this order of preference:

- defer anything non-essential that currently loads before hydration (voice engine, AI query setup, profile persistence, image chunks)
- split or delay framework/vendor code not needed for the question screen
- render the choice buttons from static markup so they are usable before the heavy chunks arrive

No design, copy, flow, or feature changes. AI, voice, profile and subscription behavior stay as-is.

## Then re-test

Repeat the same cold slow-4G run, confirm the sub-1-second tap, then walk the rest of the flow once to confirm the result card, the Listen button, and the spiritual branch still work, with a clean console.

## Report

Measured numbers before and after, pass/fail per criterion, and a list of exactly which files changed (empty list if the test passes as-is).
