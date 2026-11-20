# Batch C2: Brighter photos + Game Day drink photos

Starting commit: `e4dc032` (main, Preview only). No publish, no merge, `fix/android-location-permission-launch3` untouched. No image file changed or added.

## Part 1: Brighter photos

1. **Brightness lift (src/styles.css)** — one rule: any `<img>` that sits directly next to a `.scrim` or `.scrim-warm` layer gets `filter: brightness(1.12)`. This covers every large photo card app-wide (PhotoCard, ImageRow, Game Day/Home heroes, Hour timer, picker tiles) without editing other route files.
2. **ListCard round pictures (src/components/visual.tsx)** — add a `photo-lift` class to the ListCard `<img>` only; that class (defined in styles.css) applies the same `brightness(1.12)`.
3. **Not brightened** — AppLogo, icons, profile/contact avatar photo, Google Maps place photos: none of them sit next to a scrim or carry `photo-lift`, so they stay as is.
4. **Thinner overlay** — `--scrim` and `--scrim-warm` keep today's colors, new stops: 0.75 at 0%, 0.45 at 18%, 0.1 at 40%, 0 at 55%.
5. **Soft text shadow** — text inside a photo card (the siblings of the scrim layer) gets a subtle shadow, about `0 1px 2px / 0.55` plus `0 0 8px / 0.35` black. If any card is hard to read in screenshots, I strengthen the shadow first; I only darken an overlay if that fails, and I name the card.

## Part 2: Game Day (src/routes/gameday.tsx)

- "Soda + lime" → `drinks/mint-lime-soda.jpg`
- "Frozen lemonade" → `drinks/lemonade.jpg`
- "Drink swap" → `drinks/sparkling-citrus.jpg`
- The generic `mocktails.jpg` import is removed from this page. Titles, captions, links and layout unchanged. Page images afterwards: stadium hero, the three above, coffee, stay-in-the-seats, text-a-buddy, leave-at-the-4th — no repeats.

## Tests (new src/__tests__/batch-c2.test.ts)

1. styles.css has the brightness 1.12 rule for scrim-adjacent images and `photo-lift`; ListCard renders its image with `photo-lift`.
2. AppLogo and icons render without `photo-lift` and are not scrim-adjacent.
3. Game Day source imports mint-lime-soda, lemonade, sparkling-citrus for the three cards; no image import is used twice.
4. `git diff --name-only e4dc032` lists only the four allowed files; no image file changed or added.
5. Full suite + typecheck.

## Checks and report

Before/after screenshots at 360px, Light and Dark, for every MUST CHECK item (Home cards incl. More options, hero, Game Day, Drink Ideas, Blueprint, an opened saved plan, Hour timer). Final report: commits, changed files, tests 1–5, full suite, typecheck, list of photos that still look too dark by card name (not replaced), and confirmation of no publish/merge/image change.

Note: screenshots are simulated Samsung-size browser views, not a physical phone.
