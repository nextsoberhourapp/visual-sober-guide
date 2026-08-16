# Game Day: same flow, far less reading

Keep the original step-by-step Game Day logic (answer a question, go to the next step, end with a few things to do). Replace the long text lists and paragraph result cards with picture and icon choices, short labels, and clear progress.

## The flow (4 quick taps, then 3 plays)

```text
STEP 1  Where are you?      [stadium] [sports bar] [watch party] [home] [restaurant]
STEP 2  Who's with you?     [solo] [friends] [family] [work people]
STEP 3  Drinking around?    [everyone] [a few] [nobody] [I already started]
STEP 4  How long?           ( 15 ) ( 30 ) ( 60 )
--------------------------------------------------
THREE PLAYS   3 photo cards, 5 words each, one tap = DO THIS
              [ Show me 3 different ]  [ I need to leave ]
```

- One question per screen, big tappable tiles with an icon (and a photo on the "where" step). No sentences inside the options.
- A dot rail at the top shows step 1-2-3-4 and lets the user tap back to any earlier answer; Back and Skip stay on every step.
- "I already started drinking" jumps straight to the safe-exit / support screen instead of continuing.

## The result screen

- Three photo cards instead of three text blocks: image, 3-4 word title, a time chip (15/30/60), and one line of what it is.
- The steps ("grab a notepad…") stay, but collapsed behind the card — they only appear after DO THIS, one step at a time, so nothing is read up front.
- Bottom actions stay two buttons: Show me three different ones, and I need to leave safely.

## Reliability

- If the AI is slow or unavailable, a built-in set of game-day plays (order this, halftime move, group game, step outside) shows immediately, same visual format — the screen is never empty or stuck loading.

## Technical notes

- New route `src/routes/gameday/` flow built on the existing step pattern in `src/routes/moment.tsx` (option tiles, progress, answer state) so behavior and back handling match the rest of the app.
- The current `src/routes/gameday.tsx` hub keeps its hero and links; its cards feed into the new step flow.
- Plays come from `generateAdventures` in `src/lib/adventures.functions.ts` with a game-day context; fallbacks live in a small local list next to the route.
- Images reused from `src/assets` (gameday, mocktails, activities, support, bowling) — no new visual system, existing `PhotoCard` / tokens only.
