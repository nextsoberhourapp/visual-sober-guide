# Simplify the "Do" tab

The Do tab currently stacks five separate sections (Fill the hour, 5 minutes, Pick your mood, More options, Picked for you, More to try) with ~20 cards. Many repeat the same destination and the same photo: the drink photo appears three times ("Make a drink", "Cook or eat", "Cold and fizzy"), moving appears three times ("Get moving", "Gym", "Lift for 20"), animals three times, bowling and art twice each. That is what makes it feel crowded.

## New flow (one screen, three steps)

```text
[ hero: Fill the hour ]
HOW LONG?      ( 5 ) (15) (30) (60)   <- chips, one tap
WHAT SOUNDS GOOD?
   [Move]      [Watch]
   [Eat or drink]  [Outside]
   [Create]    [Animals]
   [Quiet]     [People]
PICKED FOR YOU  -> 3 cards max
[ Start the hour with one ]
```

- One time-chip row replaces the "5 minutes" section; the chosen length is passed through to the picks.
- One mood grid of 8 unique tiles, each a distinct topic with its own photo and icon. No topic appears twice.
- "Picked for you" keeps 3 personalized cards, no more.
- The "More options" disclosure and the "More to try" row are removed; those ideas already live inside each topic's pick screen.

## Merges (duplicates removed)

- Get moving + Gym + Lift for 20 -> **Move**
- Make a drink + Cook or eat + Cold and fizzy -> **Eat or drink** (goes to the drinks screen)
- Animal lovers + Dog park + Cat cafe -> **Animals**
- Sit quiet + Quiet time -> **Quiet**
- Text someone + Call a friend + Bowling -> **People**
- Watch something + Catch the game -> **Watch**
- Make something + Paint an hour -> **Create**
- Get outside + Evening walk -> **Outside**

## Mobile ergonomics

- 2-column tile grid, square tiles, full-width tap targets, consistent 20px gutters and section spacing.
- Time chips at least 44px tall, horizontally scrollable if needed.
- Each tile: photo, icon badge, one short label. No captions on tiles.

## Technical notes

- Only `src/routes/activities.tsx` changes; unique images stay, unused duplicate imports are dropped.
- Time chips store the choice via the existing `saveProfile`/`minutes` field in `src/lib/profile.ts` so `/pick` and `/hour` inherit it — no new state system.
- Tiles keep their current destinations (`/pick?k=...`, `/mocktails`, `/animals`, `/support`), so no routes or logic change.
