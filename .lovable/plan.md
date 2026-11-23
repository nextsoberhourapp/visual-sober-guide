# Make Hot Cocoa easier to find

Right now Hot Cocoa only appears as card 4 of 10 in "Cold, fizzy, fast" drink ideas, behind three other cards. These two small changes put it where people actually look.

## 1. Show Hot Cocoa first in "Or try"
- In the drink ideas, move "Hot cocoa, done properly" from 4th to 2nd place.
- It will show up right away under "Or try" as soon as the drink ideas open. You won't need to tap through first.
- No wording, times or other cards change. Only the order changes.

## 2. Add Hot Cocoa to the Mocktails page's simple drinks
- Add one new drink, "Hot cocoa," to the simple drink options, next to Coffee and Tea. It uses the same approved photo.
- Recipe line: "Any milk, slow heat". Line to show a server: "A hot cocoa, please."
- It works like the other simple drinks, and you can save it as a favorite.
- No other drinks, photos or saved favorites change.

## Verify
- Add tests: Hot Cocoa is 2nd in the drink ideas, the new simple drink uses the Hot Cocoa photo, and no other card uses it.
- Run all tests and the type check.
- On a phone-sized Preview in Light and Dark modes, check both spots and save screenshots.

## Rules
Preview only. No publishing or merging, and the Android location branch stays untouched. I'll wait for your approval before publishing.

## Technical details
- `src/lib/library/shared.ts`: move the `d-hot-cocoa` entry directly after `berry-spritz` in the drink ordering. Confirm with `rankedFor(defaultProfile, "drink")`.
- `src/lib/drinks.ts`: add `{ id: "hot-cocoa", name: "Hot cocoa", build: "Any milk, slow heat", server: "A hot cocoa, please.", image: hotCocoaImg.url, drinkLike: false }` to `simpleDrinks` after `tea`.
- Update the tests in `src/__tests__/batch-e-pictures.test.ts` so they allow exactly these two users of the photo.
