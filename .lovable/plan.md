# Voice pass: every screen sounds like "right now, this hour"

A copy-only review of all routes. Layout, images, icons, buttons, logic, subscription, and all legal/medical/crisis wording stay exactly as they are.

## What the review found

Most screens are already in the right voice (short, immediate, action-first): home, moment, hour, win, flex, leave, myself, mocktails, animals, nearby, companion, guide, plus.

A handful of spots still read like description or tracking language rather than "right now":

- Progress: the description still argues against streaks ("No streaks, no counting forever.") instead of just stating the win. The Guide's internal answer sheet also describes /progress and /flex as "streaks, logging and sharing wins."
- Support: description is a feature list ("Call, text or share your location... book a safe ride in one tap").
- Game day: description reads like a feature summary ("Visual game-day plan: what to order, where to stand...").
- Blueprint: description is about building a plan rather than deciding before you walk in.
- Pick: description is slightly long for a screen whose whole job is one idea, right now.
- Stories: description is fine in tone but longer than it needs to be.

## Changes

Rewrite only these strings, keeping each title under 60 characters and each description under 160:

- `progress`: description becomes hours-protected proof with no mention of streaks at all.
- `guide.functions.ts` answer sheet: replace "streaks, logging and sharing wins" with "hours you protected and a card you can share."
- `support`: description becomes "One tap to your person, your ride, or a meeting. Right now."
- `gameday`: description becomes what to hold, where to stand, how to get home — one hour at a time.
- `blueprint`: description becomes "Decide now, not there. Your drink, your ride, your exit."
- `pick`: shorten to one immediate line about the next idea for the time you have.
- `stories`: shorten to "Real people, one honest line each — from the hour you're in."

Nothing else changes: no headings, hero overlays, button labels, section titles, disclaimers, privacy/terms text, or crisis wording.

## Technical notes

All edits are inside `head()` meta arrays in `src/routes/progress.tsx`, `support.tsx`, `gameday.tsx`, `blueprint.tsx`, `pick.tsx`, `stories.tsx`, plus one string constant in `src/lib/guide.functions.ts`. Each route keeps its own unique title, description, og:title, og:description, og:type and twitter:card.
