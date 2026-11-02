# Drink Menu photo corrections (Preview only)

## What I found
`src/lib/drinks.ts` has 17 drinks (9 menu drinks, 8 Simple Drinks). Each one uses one of three general photos (`mocktails.jpg`, `hero.jpg`, `activities.jpg`). None of them shows the actual drink.

## Image source (proposed)
I'll create **17 new original photos** with the app's built-in image generator. The photos are made for this app, so there's no stock license or credit to track. They'll be saved inside the app, not linked from other websites.
- Style for all: bright daylight, light background, close-up on the glass only, no people, no hands, no words, no logos.
- Simple Drinks: ordinary glasses and mugs on a plain table (water glass, mug, juice glass). No stemware, no garnish picks, no cocktail shakers, no bar backgrounds.
- Menu drinks: a regular tumbler or highball glass with fresh ingredients. No martini, coupe or wine glasses, no bottles, no bar backgrounds, so nothing looks like alcohol.
- Each photo is about 800x800, saved as a regular image file in the app's images folder (`src/assets/drinks/`).

Option: real stock photos (for example from Unsplash) instead. This means checking the license and photographer for each of the 17, and it's harder to avoid cocktail-style shots. Tell me if you'd prefer that.

## Proposed photos

Menu drinks
| Drink | Photo |
|---|---|
| Shirley Temple | Tall clear glass of pale fizzy soda, red grenadine settled at the bottom, lime wedge, one cherry |
| Arnold Palmer | Tall glass, iced tea layered over lemonade, lemon slice, ice |
| Cranberry orange fizz | Tumbler of red-orange fizzy juice, orange wheel, ice |
| Cucumber mint cooler | Glass of clear soda with cucumber ribbons, mint leaves, lime |
| Rosemary ginger | Tumbler of golden ginger beer, rosemary sprig, lime wedge |
| Pineapple ginger | Glass of pale yellow pineapple-ginger drink, pineapple wedge |
| Grapefruit rosemary | Glass of pink grapefruit soda, grapefruit slice, rosemary sprig |
| Mint lime soda | Clear sparkling soda with lime wheels and mint |
| Berry basil fizz | Glass of deep purple-red berry soda, a few berries, basil leaf |

Simple Drinks (ordinary, nothing that looks like a cocktail)
| Drink | Photo |
|---|---|
| Iced tea | Plain glass of amber iced tea with ice and a lemon slice |
| Lemonade | Glass of cloudy lemonade with ice next to a halved lemon |
| Sparkling water + citrus | Water glass of sparkling water with lemon and lime slices |
| Cranberry + soda | Plain glass of light red cranberry soda with ice |
| Pineapple + soda | Plain glass of pale yellow pineapple soda next to pineapple chunks |
| Coffee | Ceramic mug of black coffee on a wooden table |
| Tea | Ceramic cup of hot tea with a tea bag string, on a saucer |
| Fresh juice | Short glass of fresh orange juice next to halved oranges |

## What changes
- `src/lib/drinks.ts`: only the 17 `image` lines, each pointing to its own new photo.
- 17 new photos in `src/assets/drinks/`.
- The three old photos stay, because other screens still use them, and so do the "Make your own" drink and the fallback image.
- No changes to names, recipes, favorites, buttons, the image overlay, AI, voice, billing or privacy.

## Checks after building
- I'll look at each photo myself and redo any that show people, words, stemware or the wrong drink.
- Run the full test suite and type check.
- View the Drink Menu at Samsung phone size in Light and Dark mode.
- I won't publish.
