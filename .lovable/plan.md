# Replace the breathing timer with a real-time "moment check-in" journey

Tapping a time on the home hero currently drops you onto a breathing countdown. Instead, it starts a short, visual, one-question-at-a-time check-in that ends in a live AI adventure built for the exact moment you're in.

## The new flow

Each step is one full-screen question with big image/icon choice tiles (no reading walls), a thin progress bar at the top, and a history-preserving back arrow. Steps mirror the original app's questions:

```text
1. How much time?        5 / 10 / 15 / 20 / 30 / 60 / Not sure
2. Where are you?        Home alone · Friends drinking · Restaurant or bar ·
                         Work · Hotel or traveling · In my car · Somewhere else
3. How strong is it?     Mild · Strong · Very strong · Out of control
4. Is alcohol near you?  Yes · No · Someone is offering · Already started
5. What triggered it?    Stress · Loneliness · Boredom · Anger · Relationship ·
                         Celebration · Social pressure · Other
6. How should we help?   Gentle · Straight talk · Spiritual · Keep me distracted
   -> Your adventure
```

Safety branch: choosing "Out of control" or "Already started" immediately surfaces a card with 988, safe person, and safe ride before continuing — the user can still go on to the adventure.

## The payoff screen

Not a countdown. An adventure card that feels like a mission:
- Big photo, short punchy title, one "why this fits" line, one concrete first step
- Answers feed straight into the existing AI adventure generator, so results react to place, urge strength, trigger and support tone
- Three actions only: **START THIS**, **SHOW ME ANOTHER**, **SOMETHING DIFFERENT**
- Once started, a quiet elapsed strip (no breathing orb, no percentage coaching), plus voice support and companion links
- Finish logs to progress as before

## Technical notes

- New route `src/routes/moment.tsx` holds the step flow; state kept in local component state and written back into the saved profile so the AI and later screens stay in sync.
- `src/routes/hour.tsx` becomes the started-adventure screen: keep the timer value, voice bar, change-time chips, companion and progress links; remove the breathing orb copy and breathe-focused CTA.
- Home hero time buttons (`src/routes/index.tsx`) route to `/moment` with the chosen minutes preselected, so step 1 is skipped when they already picked.
- `src/lib/adventures.functions.ts` input gains `place`, `urge`, `alcoholNear`, and `supportTone` fields, all fed into the prompt; existing fields and error handling unchanged.
- Existing images and design tokens reused; no new palette or typography.
