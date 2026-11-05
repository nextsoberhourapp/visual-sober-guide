# NSH2: Revised Drink Menu plan (Preview only)

## 1. Files to change
- `src/lib/drinks.ts`: the 17 `image` lines, 4 "ginger beer" wording spots, and a small change in `loadFavoriteDrinks()`.
- `src/__tests__/drink-favorites.test.ts`: a new test file using simulated saved data only.
- No other files change. The 17 photos in `src/assets/drinks/` stay as they are. `mocktails.tsx`, the overlay, navigation and the storage keys don't change.

## 2. Photo assignments (unchanged from the approved list)
shirley → shirley-temple.jpg, arnold → arnold-palmer.jpg, cran-orange → cranberry-orange-fizz.jpg, cucumber-mint → cucumber-mint-cooler.jpg, rosemary-ginger → rosemary-ginger.jpg, pineapple-ginger → pineapple-ginger.jpg, grapefruit-rosemary → grapefruit-rosemary.jpg, mint-lime → mint-lime-soda.jpg, berry-basil → berry-basil-fizz.jpg, iced-tea → iced-tea.jpg, lemonade → lemonade.jpg, sparkling-citrus → sparkling-citrus.jpg, cran-soda → cranberry-soda.jpg, pineapple-soda → pineapple-soda.jpg, coffee → coffee.jpg, tea → tea.jpg, fresh-juice → fresh-juice.jpg.

## 3. Wording changes: "ginger beer" → "sparkling ginger soda"
- Rosemary ginger build: "Rosemary + alcohol-free sparkling ginger soda + lime"
- Rosemary ginger server line: "Alcohol-free sparkling ginger soda with lime and a fresh rosemary sprig. No alcohol, please."
- Pineapple ginger build and server line: the same swap.
- Build-your-own base and finish lists: "Alcohol-free ginger beer" → "Alcohol-free sparkling ginger soda".
- "Ginger ale" and all drink names stay as they are.
- Question for you: should "Alcohol-free" stay in front? The plan keeps it, since the change you asked for only swaps the words "ginger beer".

## 4. How saved favorites are looked up by ID
- Saved favorites stay under the same key, `nsh.drinkFavorites`, in the same format.
- When a saved drink is loaded, its `id` is looked up in `drinks` and `simpleDrinks`.
  - If it's found, the app shows the current catalog drink (name, recipe, server line and new photo), keeping the saved ID and its place in the list. This means an old Arnold Palmer favorite shows the new photo, and an old Rosemary ginger favorite shows the new wording.
  - If it isn't found (custom drinks with an ID starting `custom:`, or unknown older entries), the current behavior stays: the saved text is kept, and the photo comes from the old three-photo list, falling back to `mocktails`.
- Nothing is deleted, reset or rewritten when favorites load. Storage is only written when a favorite is added or removed, as now.
- The old three-photo list stays as it is and isn't expanded. When a favorite is saved, built-in drinks still store an old photo name (usually "mocktails"). That's harmless, because the photo is looked up by ID when the favorite loads.
- Custom drink IDs (`custom:` + recipe) don't change.

## 5. Tests (simulated saved data)
1. A saved Arnold Palmer stored with `img: "hero"` loads with the Arnold Palmer photo.
2. A saved Rosemary ginger with the old "ginger beer" text loads with the new photo and the new wording.
3. Saved Simple Drinks (for example iced tea and coffee) still show as favorites.
4. A saved custom drink keeps its own recipe, its old-list or fallback photo, and its favorite status.
5. An unknown saved entry loads safely with the fallback photo, and broken saved data returns an empty list.
6. Add, remove, then reload works, and the favorites list keeps its order.
7. All 17 built-in drinks point to their assigned photo files, checked by filename.
- Then run the full test suite and the type check.

## 6. Checks after building
- Use the automated photo check (test 7).
- Take screenshots of the Drink Menu at Samsung phone size in Light and Dark mode.
- I won't publish or deploy.

## 7. Risks and limits
- A custom drink saved before this change with the old "Alcohol-free ginger beer" choice keeps its old wording. If you build the same drink again, it now uses the new wording, so it saves as a separate favorite instead of matching the old one. Fixing this would mean changing how custom drinks are identified, which this plan doesn't do.
- Custom drinks keep the general `mocktails` photo, as they do now.
- The screenshots are from a simulated phone, not your actual Samsung.
