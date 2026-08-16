# Add a friendly "please wait" loading message

## Goal

When an AI-driven screen is fetching results, show a clear, calm message that tells the user to wait while the page finishes loading. This reduces the feeling that the app is stuck or blank.

## What will change

- Add a reusable `LoadingMessage` component in `src/components/visual.tsx` that displays:
  - A short, supportive line: "Finding something for right now… please wait while we finish loading."
  - A subtle pulsing/spinner icon (using the existing `Sparkles` or `Loader` icon) so the screen feels alive.
  - The same visual treatment already used by `SkeletonCard` in `SpiritualFlow.tsx` so the experience stays consistent.

- Use the new component on the AI result screens that currently show only minimal or no text during load:
  - `src/routes/pick.tsx` — while `ai.isLoading` and no cards are ready yet.
  - `src/routes/moment.tsx` — while the final adventure card is loading after the check-in steps.
  - `src/routes/animals.tsx` — while AI/local place results are loading.
  - `src/routes/nearby.tsx` — while Google Maps results are loading.
  - `src/routes/game-plan.tsx` — while the game-day plan is loading.

- Keep the existing skeleton cards where they already exist (SpiritualFlow); only replace the plain "Finding something for right now…" text with the richer, more explicit message.

## Out of scope

- No new routes, no behavior changes, no AI prompt changes, no new images or libraries.
- No changes to non-AI screens.
