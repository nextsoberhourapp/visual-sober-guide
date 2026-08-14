# Fix duplicate photos on "Do this instead"

Two images are reused on that screen:

- `myself.jpg` — used for both **Get moving** and **Gym**
- `activities.jpg` — used for both the **hero banner** and **Get outside**

## What changes

1. Generate a new gym photo (adult lifting weights in a bright modern gym, diverse, no alcohol) and use it only for the **Gym** card.
2. Generate a new outdoors photo (person on a sunlit trail / waterfront walk) and use it only for the **Get outside** card, so it no longer repeats the hero collage.

Everything else — layout, titles, icons, routes, colors, navigation — stays exactly as is. Only these two card images change.

## Technical notes

- New assets: `src/assets/gym.jpg`, `src/assets/outside.jpg`
- Edit only the two `PhotoCard` image props in `src/routes/activities.tsx` plus the imports.
