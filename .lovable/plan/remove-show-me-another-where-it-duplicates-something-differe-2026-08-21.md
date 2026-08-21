# Remove "Show me another" where it duplicates "Something different"

Two screens currently show both buttons side by side, and they feel like the same thing. One button stays, and it gives a genuinely different kind of sober activity each tap.

## Where it changes

- Check-in result (after "I want to drink right now") — remove SHOW ME ANOTHER, keep SOMETHING DIFFERENT full width under TRY THIS.
- Animal lovers pick screen — same change.
- Do / pick screen — this one only has SHOW ME ANOTHER (no duplicate). It gets renamed to SOMETHING DIFFERENT and uses the same "give me a truly different thing" behavior, so the wording is consistent everywhere.

Left alone (no duplicate there, different meaning): drink ideas ("Show me another" drink), Near me ("Show me another" place), and the spiritual deck.

## What SOMETHING DIFFERENT does now

Instead of stepping to the next card in the same deck, it jumps to a different kind of activity: if you were just shown something creative, the next one comes from a different lane — moving, watching, outdoors, food, animals, people, quiet, adventurous. Painting → comedy show → bowling → jazz → hiking → cooking class → skating → photography.

It still marks the skipped idea as "not for me" so it stops coming back, and pulls a fresh AI batch when the current set is used up.

## Spacing

The two-column button row becomes one full-width button, matching the TRY THIS button above it. Everything below (Change time, Real places near me, Back, Need help right now) keeps its current position and spacing.

## Technical notes

- `src/components/MomentResult.tsx`: drop the `RefreshCw` "SHOW ME ANOTHER" button and the `grid-cols-2` wrapper; SOMETHING DIFFERENT stays as the single secondary action and now advances the index as well as marking rejected.
- `src/routes/animals.tsx`: same removal; `another` handler folded into `somethingDifferent`.
- `src/routes/pick.tsx`: relabel the single secondary button to SOMETHING DIFFERENT with the `Shuffle` icon and warm tone, and route it through the variety-aware picker.
- Variety picker: when advancing, skip forward past cards whose category matches the current card's category before wrapping; when nothing new is left, increment the batch to request a fresh AI set. No change to `src/lib/adventures.functions.ts`, prompts, profile storage, voice, or images.
- Update the guide's feature description string in `src/lib/guide.functions.ts` so it no longer names a removed button.
