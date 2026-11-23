# Hot Cocoa: easier to find (revised)

## 1. Rename the drink heading to "Something to sip"
- Change the displayed text "Cold, fizzy, fast" to "Something to sip" in the only two places it appears: the drink ideas heading and the "Instead of a drink" card on the hour screen.
- The internal category ("drink"), links, AI requests and saved values stay the same. Only the words on screen change.

## 2. How drink ideas are ordered (checked, no change)
- The app gives every drink idea a score based on the person's profile: interests, energy, alone or with people, budget and time. It shows the highest scores first.
- When two ideas have the same score, the one listed earlier comes first. Berry spritz and Citrus fizz are listed before Hot Cocoa, so they come first when scores tie.
- Hot Cocoa's position depends on each person's profile. It isn't fixed, so I won't promise it shows second. With the default profile today it is card 4 of 10, which I checked by running the ordering directly.
- I'm leaving the ordering alone. Changing scores would also move other activities around the app.

## 3. Put Hot Cocoa where people look on the Drink ideas (Mocktails) page
This is the smallest safe change: add one new drink card, "Hot cocoa," that shows up the same way in both modes.
- **Regular mode:** it is added at the end of the drink list.
- **Trigger-safe mode** ("Drink-like options trigger me"): it is added to the simple options, after Tea.
- It uses the approved photo. Recipe line: "Any milk, slow heat". Line to show a server: "A hot cocoa, please." It is not marked as drink-like.
- It is one drink with one ID shared by both modes, so saving it as a favorite works in either mode and shows only once in Saved drinks.
- No existing drinks, photos, favorites, order or the trigger-safe setting change. The "Hot cocoa, done properly" idea card stays exactly as it is now.

## Verify
- Tests: "Cold, fizzy, fast" no longer appears and "Something to sip" appears in both places; the category value is still "drink"; Hot Cocoa is in both drink lists exactly once with the same ID; a saved Hot Cocoa favorite appears in both modes; only the two Hot Cocoa cards use the photo; all existing drink IDs are unchanged.
- Run all tests and the type check.
- On a phone-sized Preview (412×915) in Light and Dark modes, check the new heading, Hot Cocoa in regular mode and Hot Cocoa in trigger-safe mode. Save screenshots.

## Rules
Preview only. Nothing is built until you approve the plan, and nothing is published, merged or changed on the Android location branch.

## Technical details
- `src/lib/profile.ts:160` → `drink: "Something to sip"`. `src/routes/hour.tsx:218` → `title: "Something to sip"`.
- `src/lib/drinks.ts`: `const hotCocoa: Drink = { id: "hot-cocoa", ... image: hotCocoaImg.url, drinkLike: false }`. Append it to `drinks` and insert it into `simpleDrinks` after `tea`. `drinkCatalog` (a Map keyed by ID) dedupes it, and `visibleDrinkFavorites` allows it in simple mode.
- Ordering: `rankedFor` = `score()` descending with a stable sort over the `suggestions` order (`activity-images.ts` entries before `libraryIdeas`). Not modified.
- Update the photo-use test in `src/__tests__/batch-e-pictures.test.ts`, and add drink tests next to `drink-favorites.test.ts`.
