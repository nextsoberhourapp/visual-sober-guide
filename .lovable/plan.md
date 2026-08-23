# Make it feel like an adventure, not homework

No redesign. Same pages, colors, fonts, logo, nav, AI, voice, profiles, subscription and safety features. Three changes to how activities are offered and how one thing leads to the next.

## 1. Three options at a time

On the pick screen (and the check-in result), instead of one card at a time you see one big picture card plus two smaller "or try" cards under it — three real options on screen. Tapping a small card promotes it to the big card instantly, no reload.

Choices stay simple and always in this order:

- TRY THIS
- SOMETHING DIFFERENT
- SURPRISE ME

## 2. SURPRISE ME feels like a surprise

SURPRISE ME jumps to the most unexpected option that still fits the person: a different lane than anything they've seen this session, favoring the bigger, more exciting ones (comedy show, climbing, kayaking, go-karts, skating, live jazz, cooking class, escape room, horseback riding, arcades, museums, photography) instead of the next quiet indoor idea. It shows a short "Didn't see that coming" flash on the card so the tap feels rewarding.

SOMETHING DIFFERENT keeps its current job: a different kind of activity, and the skipped one stops coming back.

## 3. One experience leads to the next

The celebration screen after a finished timer gets one extra line and keeps its existing three buttons: "That's one new thing. Ready for the next?" — KEEP GOING now lands on a fresh suggestion deck rather than the generic list, so finishing naturally opens the next discovery. Nothing traps the user: I'M GOOD FOR NOW still exits home.

Language across these screens gets tightened to short, adult, exciting lines ("Your next one", "Worth doing tonight") — no clinical or coping-exercise wording.

## Personalization

Profile (interests, energy, body, budget, time, location) keeps driving suggestions. With no profile yet, the three options are deliberately spread across lanes — one low-key, one social/creative, one adventurous — so a brand-new user still sees variety.

## Technical notes

- `src/routes/pick.tsx`: render current card plus two upcoming cards from the same deck as tappable alternates; add a third `SURPRISE ME` action button (Sparkles, warm tone) next to the existing two.
- `src/components/MomentResult.tsx` and `src/routes/animals.tsx`: same three-option row and alternates, reusing the existing card markup.
- Shared picker helper (new small module in `src/lib`): `nextDifferent()` (existing behavior) and `surprise()` which prefers cards whose `cat`/`planAhead` differ most from what's been seen; falls back to a new AI batch when exhausted.
- `src/lib/adventures.functions.ts`: prompt tweak only — require the 5 ideas to always include at least one standout outing from the adventure/social lanes, and lean the wording toward discovery. No schema, model or API changes.
- `src/routes/win.tsx`: one added line of copy; KEEP GOING routes to `/pick` with the user's saved minutes. Buttons, confetti, chime, logging untouched.
