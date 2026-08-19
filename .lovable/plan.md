# Verify the help-style page opens in under 1 second on a slow phone

Measurement only. No design, copy, or feature changes.

## What gets tested

The check-in screen at `/moment`, stepped to the last question: "How do you want us to help?" with GENTLE, STRAIGHT TALK, SPIRITUAL, KEEP ME DISTRACTED.

## How

1. Open the app in a phone-sized browser (390x844) with network throttled to slow 4G (about 1.6 Mbps down, 150 ms latency) and no cache.
2. Load `/moment?m=15`, then tap through Where / Urge / Alcohol near / Trigger to reach the help question.
3. Record, for the help question specifically:
   - time from tap to the four choices being visible and clickable
   - first paint and time-to-interactive for a cold `/moment` load
   - number and size of network requests made before the choices render
4. Tap GENTLE and confirm the personalized result still loads afterward (loading message, then result card with the Listen button).
5. Repeat once on the SPIRITUAL path to confirm that branch still works.
6. Capture screenshots and the console log for errors.

## Result

A short report: measured times, pass/fail against the 1-second target, and confirmation that AI and voice still work after the selection.

If the target is missed, I will report what is still blocking first paint and propose a follow-up fix before changing any code.
