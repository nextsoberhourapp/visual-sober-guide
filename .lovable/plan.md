# Voice guardrails + CTA copy pass

Two pieces: an automated wording check that runs with the test suite, and a copy pass on the CTA labels for Pick, Scenarios (Game day / Game plan), Support and Progress.

## 1. Automated voice checks

A single test file scans route files and fails when a screen drifts from the "short, immediate, next-hour" voice.

Rules it enforces:

- **Banned words in user-facing text**: streak, sober days/day count, recovery journey, wellness journey, dashboard, "you got this", "stay strong", "one day at a time", "forever", clinical/diagnostic terms (alcoholic, disorder, diagnosis), and "replacement for" claims.
- **Every route has head metadata**: unique title and description, title under 60 chars, description under 160.
- **CTA length**: button/card labels stay at 5 words or fewer.
- **Voice presence**: titles/descriptions on the main action screens lead with an immediate cue (now, next hour, right now, tonight, this hour, one hour).

Legal and crisis copy is exempt: `terms.tsx`, `privacy.tsx`, the disclaimer component, and crisis-line text are skipped so wording there stays verbatim.

Failures print the file, the offending string, and the rule, so the fix is obvious.

## 2. CTA label pass

Current labels rewritten to the next-hour voice (shorter, action-first, present tense):

**Pick** — keep the three-choice structure: TRY THIS / SOMETHING DIFFERENT / SURPRISE ME stays (it already matches the voice); the secondary controls under it get tightened to match ("Change my time", "Change activity").

**Game day (scenarios)**
- Build my game plan → Plan this hour
- Get through this quarter → Start this hour
- Line up a ride home → Get my ride now
- I stayed sober — celebrate → Celebrate this hour

**Game plan** — step CTAs shortened to the same present-tense pattern.

**Support**
- Book a safe ride → Get me a ride
- Add a trusted contact → Add my person
- Crisis help line → unchanged (crisis wording stays verbatim)
- Share where I am → unchanged (already short and immediate)

**Progress**
- Share my proof → Share this hour
- Sober flex → Show my flex
- Start another hour → Protect one more hour

Card titles on these screens are checked against the same rules and shortened only where they exceed the limit.

## Technical notes

- Add `vitest` as a dev dependency and a `test` script; the check lives in `src/__tests__/voice.test.ts` and reads route files from disk (no rendering), so it is fast and has no browser dependency.
- Rules live in an exported config object at the top of the test file, so banned terms and exemptions are easy to extend.
- Only label strings and the new test file change — no layout, images, icons, navigation, logic, payments, or disclaimer content.
