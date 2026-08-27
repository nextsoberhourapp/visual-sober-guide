Wording pass: the next hour, made worth staying sober for

Text-only. No pages, layout, images, icons, buttons, navigation, AI, voice, profiles, subscriptions, Maps, database, or safety/legal wording change. Only user-facing strings and page titles/descriptions get edited, and only where the new line clearly strengthens the identity.

## Core message

"Don't figure out forever. Let's make the next hour worth staying sober for."  "Don't  lose your power for one tempting hour."

Used in three high-impact spots only, so it stays fresh:

- Home hero support line (currently "Forget forever. Just protect the next hour.")
- Guide intro line
- Plus page intro line

## Screen-by-screen wording

Home

- Hero support line carries the core message; headline, "Right now" label, minute buttons and all section titles stay exactly as they are.
- Two card captions lean into discovery instead of description: "Find me something to do" keeps its title, gains a short caption like "Something good for the next hour"; the blueprint caption stays factual.
- Page title/description shift from "get through" to "make the next hour worth it" tone.

Picked for you (/pick)

- Description becomes one warm discovery line: "One good idea for the hour in front of you. Not it? Try something different."

Do this instead (/activities)

- Meta description leans on "What sounds good right now?" and mini-adventures. Hero overlay and every card label stay unchanged.

Your hour (/hour)

- Description reads like a mini-adventure rather than a guided countdown; timer, controls and messages untouched.

Animals, Game day, Blueprint, Stories, Progress, Win

- Only the meta description lines get a light touch where they still read like feature summaries. Card titles, captions and all on-screen content stay as-is.

Moment (/moment)

- Unchanged. The questions and chips are already immediate and short.

## Not touched

Every AI prompt, timer message, activity data file, fallback copy, disclaimers, privacy/terms, crisis/988 wording, Founding Supporter copy, Codemagic/Android files, and all component structure and styling.

## Technical notes

Edits are limited to JSX text nodes and `head()` meta strings in `src/routes/index.tsx`, `pick.tsx`, `activities.tsx`, `hour.tsx`, `animals.tsx`, `gameday.tsx`, `blueprint.tsx`, `stories.tsx`, `progress.tsx`, `win.tsx`, `guide.tsx`, `plus.tsx`. No prop signatures, no new files. Each route keeps a unique title (<60 chars) and description (<160 chars) with its og pairs, and the existing voice tests must still pass.