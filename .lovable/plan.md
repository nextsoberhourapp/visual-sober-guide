# Spiritual flow: no drinks, real faith path, more visual

## The bug

Picking **Spiritual** in the moment check-in still asks for a general adventure, so drink ideas (e.g. "Berry spritz") come back. On the Faith & quiet screen, two of the four tiles also send you to the general picker instead of a faith lane.

## New spiritual flow (matches your last two screenshots)

```text
Spiritual  ->  Tradition          ->  What do you need?          ->  Result
               Christian [Change]     Encourage me                   Image + short line
               Catholic               Help me pray or reflect        1-2-3 steps
               Jewish                 Give me spiritual guidance     Time / theme chips
               Muslim                 Give me a faith-based activity Show me another
               Buddhist                                              Continue to my plan
               Spiritual, not religious
               Other
```

- Tradition is remembered in your profile, with a small **Change** link on the header — exactly like the screenshot.
- The four intent buttons stay visible; tapping one highlights it and opens the result underneath, so you can switch without losing your place.
- **Show me another** regenerates only the result. **Continue to my plan** starts the hour as it does today.
- Result content never mentions alcohol, drinks, mocktails or drink rituals — the drink category is blocked in this lane.

## Making the activity feel alive (not a wall of text)

- Each result gets a **photo header** matched to the intent (candlelit quiet, sunrise walk, hands serving, open journal) instead of plain text.
- Steps become **numbered visual step chips** with an icon each, fading in one after another so it reads as a sequence, not a paragraph.
- A **motion cue** on movement-based activities: a soft pulsing ring / progress bar showing the step you're on.
- Intent buttons become **icon tiles** (heart, praying hands, compass, sparkle) rather than plain outlined rows.
- Tradition picker is a **compact icon tile grid**, one tap.
- New images generated for this lane: quiet candle, sunrise prayer walk, serving/volunteering, journaling/reflection.

## Where it applies

- `/moment` — choosing Spiritual routes into this flow instead of the generic adventure card.
- `/faith` (Faith & quiet) — same tradition + 4-intent flow replaces the current mixed tiles, so it never lands on drink suggestions.

## Technical notes

- `src/lib/adventures.functions.ts`: add optional `faithTradition` and `faithIntent` inputs, plus a hard rule banning drink/food-ritual ideas and forcing `cat: "faith"` when the intent is spiritual.
- `src/lib/profile.ts`: store `tradition` alongside the existing `spiritual` flag.
- New shared component for the spiritual flow (tradition grid, intent tiles, animated step list), reused by `/moment` and `/faith`.
- Uses existing tokens and `animate-fade-in`; no new colors, no changes to other routes or flows.
