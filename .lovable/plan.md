# Replace remaining teal cards with photos (Preview only)

Baseline: HEAD 46073fc, clean.

## Teal cards still in the app (7)

| Card | Photo | Fit |
|---|---|---|
| Movie night with a friend (`s-movie-friend`) | New upload (two friends, popcorn, white cups) | Good. TV shows readable "movie night with a friend" (kept as you chose earlier) |
| Rain or ocean sounds, eyes closed (`q-sound-bath`) | Rainy_Ocean_Meditation_at_Home | Good |
| Shoot hoops (`shoot-hoops`) | Sunlit_Park_Court_Showdown | OK — card is solo, photo is a group pickup game |
| Run snack duty (`gd-snack-duty`) | none | Couch-snacks photo is one woman relaxing, not hosting — stays teal |
| Play a game for one hour (`controller-hour`) | none uploaded | stays teal |
| Write your score prediction (`gd-predict`) | none uploaded | stays teal |
| AI drink ideas fallback (`categoryImages.drink`) | none | stays teal |

## Steps
1. Shrink each chosen PNG evenly to 1024×768 JPG (no other edits), upload as assets: `movie-friend.jpg`, `sound-bath.jpg`, `shoot-hoops.jpg`.
2. Change only the photo on those three cards (`src/lib/library/shared.ts`, `src/lib/activity-images.ts`); all wording, times, filters unchanged.
3. Update built-in image ID list/tests; add one test per card; remove those IDs from any teal-card expectations.
4. Full tests + typecheck; screenshots phone/desktop Light/Dark with tap directions.
5. Commit. No publish, merge or Android build.

## Still needs photos
Play a game for one hour, Write your score prediction, Run snack duty, AI drink fallback.
