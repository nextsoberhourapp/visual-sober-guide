# Simplify the Do tab flow

The crowding is mostly on the second screen (after you tap a topic like "Get moving"): one card plus six buttons, a "Your picks" row of three lookalike thumbnails, and an "Urge getting stronger?" block — all competing at once. The first screen also repeats itself: a "Picked for you" row and a "Start the hour with one" button both do the same thing as the topic tiles.

## Screen 1 — Do (topic picker)

```text
[ Fill the hour ]
HOW LONG?   (5) (15) (30) (60)
WHAT SOUNDS GOOD?
   [Move]   [Watch]
   [Eat or drink]  [Outside]
   [Create] [Animals]
   [Quiet]  [People]
[ SURPRISE ME ]
```

- Remove the "Picked for you" row (three cards that just re-enter the same topics).
- Replace "Start the hour with one" with a single "Surprise me" button that opens a pick with no topic filter.
- Nothing else on this screen changes: same tiles, same photos, same destinations.

## Screen 2 — the pick screen (main fix)

One card, one obvious action, everything else quiet.

```text
[ photo card: title + why + START HERE step ]
   ( • • • )  2 of 6
[  TRY THIS  ]           <- primary, full width
[ SHOW ME ANOTHER ]      <- single secondary
   Change time · Real places near me · Back   <- small text row
   [ Need help right now? ]  -> one line, opens Support
```

- Six buttons become two: TRY THIS and SHOW ME ANOTHER. "Surprise me" folds into "Show me another" (it already advances to a new suggestion); shuffling to a fresh AI batch happens automatically once you reach the end of the deck.
- "Change time", "Real places near me" and "Back" drop to a single small text row under the buttons instead of three large tiles.
- The "Your picks" thumbnail row and "More options" are removed — they show near-identical photos and duplicate what "Show me another" does.
- "Urge getting stronger?" (two large cards) collapses into one quiet line: "Need help right now?" linking to Support, which already offers both talk-to-someone and safe-ride/exit.
- "Try one of these instead" only appears when there is genuinely nothing to show, not after every surprise tap.
- Keep the START HERE first-step card — it is the most useful text on the screen.

## Also fixed

- The picks thumbnails currently reuse the same photo for every card because AI results map to one image per category. Removing that row removes the repeated-photo look shown in the screenshots.

## Technical notes

- Files: `src/routes/activities.tsx` (remove ImageRow section, swap final button) and `src/routes/pick.tsx` (button consolidation, remove picks grid + more-options paging, condense urge block).
- No changes to routes, destinations, AI logic in `src/lib/adventures.functions.ts`, profile storage, or images.
- `page`/`moreOptions` state in pick.tsx is dropped; `batch` increments automatically when the deck wraps so fresh AI suggestions still arrive.
