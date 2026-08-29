# Consistent "next hour" tagline across short descriptive spots

Text-only pass. No pages, layout, colors, images, icons, buttons, navigation, logic, AI, voice, profiles, subscriptions, or Google Play/build configuration change. Only short user-facing descriptive strings (captions, meta descriptions, intro lines) get edited, and only where a "next hour" tagline fits naturally.

## Tagline set

Rotate a small family of short lines so the app doesn't repeat itself:

- "Don't figure out forever. Just the next hour."
- "Make the next hour worth staying sober for."
- "What sounds good for the next hour?"
- "Give this moment somewhere better to go."
- "See where this hour takes you."

## Where it lands (only where it fits)

- `src/routes/index.tsx` — hero support line already carries the core message; keep it. Align captions that still describe instead of invite (e.g. activity/support cards).
- Meta descriptions on content routes that still read like feature summaries: `activities.tsx`, `pick.tsx`, `hour.tsx`, `animals.tsx`, `gameday.tsx`, `blueprint.tsx`, `stories.tsx`, `progress.tsx`, `nearby.tsx`, `mocktails.tsx`, `confidence.tsx`.
- `guide.tsx` / `plus.tsx` intro lines — reinforce the personal-adventure-guide identity.
- Any short caption on home cards that reads generically gets one tagline line instead.

## What stays untouched

Headlines, button labels, section titles, questions/chips on /moment, timer messages, AI prompts, activity data, disclaimers, privacy/terms, crisis/988 wording, Founding Supporter copy, all component structure and styling, and `codemagic.yaml`/`capacitor.config.ts`.

## Technical notes

- Edits limited to JSX text nodes and `head()` meta strings. No prop changes, no new files.
- Each route keeps a unique title (<60 chars) and description (<160 chars) with matching og:title/og:description pairs.
- The existing voice tests (`src/__tests__/voice.test.ts`) must still pass after the pass.
