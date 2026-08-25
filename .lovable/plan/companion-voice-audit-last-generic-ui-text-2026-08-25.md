# Companion voice audit + last generic UI text

Two wording passes. No safety logic, routing, crisis text, layout, or images change.

## 1. Sober companion voice

The companion's replies come from a small set of written responses (plus its AI prompt siblings for guide, adventures, animals, confidence). Audit and tighten:

- **Companion replies**: keep every safety behavior exactly as-is (don't drive → safe ride, distress → person/ride/support), but shorten each line to the next-hour voice: present tense, one idea, names the next move. Example direction: "Nothing to fix. Just this next 15 minutes — start it and I'll check in."
- **Opening line and hero line**: shorter, immediate ("I'm here. What's going on right now?" stays; hero line tightened).
- **Quick chips**: keep the three, keep them first-person and short.
- **Prompt tone lines** in the AI prompt files (guide, adventures, animals, confidence): add the same voice constraint — short sentences, right-now framing, no "journey", "recovery", "keep going forever" language. Only the tone/style instructions change; task rules, hard bans, and safety redirects stay verbatim.

## 2. Remaining generic UI text

Sweep buttons, tooltips/aria-labels, empty states, loading and confirmation copy for last generic phrases:

- Timer messages using "Keep going" / "You're doing it" → next-hour phrasing that names the hour.
- Progress section heading "Hours you're proud of" → hour-focused wording.
- Admin loading line "Loading… please wait." → the app's standard loading message wording.
- Empty states on pick, nearby, animals, blueprint, game plan (no-result and error states) → short immediate lines with a clear next tap.
- Confirmation copy (delete-everything on You, celebration screen) → short, present tense. Delete confirmation keeps its warning meaning verbatim in substance.
- aria-labels and placeholders checked for clarity only; changed only where generic.

Legal, medical-disclaimer and crisis-line wording stays byte-identical.

## 3. Guardrail

Extend `src/__tests__/voice.test.ts` banned-phrase list with the phrases removed here ("keep going", "you're doing it", "please wait", "proud of") so they can't return, keeping the existing exemptions for legal and crisis files. Run the suite after the copy pass.

## Technical notes

Files touched: `src/routes/companion.tsx`, `src/lib/timer-messages.ts`, `src/lib/guide.functions.ts`, `src/lib/adventures.functions.ts`, `src/lib/animals.functions.ts`, `src/lib/confidence.functions.ts`, `src/routes/progress.tsx`, `src/routes/admin.tsx`, plus empty/error-state strings in `pick.tsx`, `nearby.tsx`, `animals.tsx`, `blueprint.tsx`, `game-plan.tsx`, `win.tsx`, `profile.tsx`, and the test file. String literals only — no components, props, schemas, or handlers restructured.
