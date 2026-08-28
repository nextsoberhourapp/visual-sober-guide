# Wording pass: personal sober adventure guide

Text-only. No pages, layout, images, icons, buttons, navigation, AI, voice, profiles, subscriptions, payments, Maps, database, disclaimers, or build/config changes. Only short user-facing support lines and meta descriptions get edited, and only where they still sound like generic recovery-app copy.

## Voice target

Adventurous, warm, playful, adult, never preachy or clinical. The brand feel: not "get through the next hour" but "discover something worth doing with the next hour."

## What changes

Meta descriptions and short support/caption lines only, in these routes:

- `index.tsx` — keep hero headline and buttons as-is; the support line already carries the core message. Light touch on captions that still describe instead of invite (e.g. lean into "what sounds good right now").
- `pick.tsx` — description emphasizes one good idea and discovery.
- `activities.tsx` — already strong; only adjust if any line still reads like a task list.
- `hour.tsx` — meta description reads like a mini-adventure, not a countdown.
- `animals.tsx`, `gameday.tsx`, `blueprint.tsx`, `stories.tsx`, `progress.tsx`, `win.tsx`, `mocktails.tsx`, `nearby.tsx`, `confidence.tsx` — only meta descriptions that still read like feature summaries.
- `guide.tsx` / `plus.tsx` — intro lines reinforce the adventure-guide identity where they don't already.

Lines in the new voice (used only where they fit naturally): "What sounds good right now?", "Let's find something you'd actually enjoy.", "See where this sober hour takes you.", "Ready to try something different?", "Give this moment somewhere better to go."

## Not touched

Button labels, headings, section titles, AI prompts, timer messages, activity data, fallback copy, safety/988 wording, medical disclaimers, privacy/terms, Founding Supporter copy, Codemagic/Android files, all structure and styling. `moment.tsx` stays as-is (already immediate and short).

## Technical notes

Edits limited to JSX text nodes and `head()` meta strings. Every route keeps a unique title (<60 chars) and description (<160 chars) with og pairs. The existing voice tests (`src/__tests__/voice.test.ts`) must still pass.
