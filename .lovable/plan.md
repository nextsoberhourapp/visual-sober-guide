# Fix snack photos and fill blank cards

## 1. Swap the two snack photos
- "Take snacks to your meeting" gets the snack table photo (man setting out snacks at the counter).
- "Run snack duty" gets the stadium photo (man carrying hot dogs and snacks).
- "Do the food run" keeps the stadium photo as it has now.

## 2. New photos
- Seated side stretches → "Gentle or chair yoga". It shows a blank teal card today because it shares a picture with other cards.
- Painting class → "Fill a page with doodles". It shares one art picture with two other cards, so it can show blank teal. "Paint or sketch" keeps its current painting photo.
- Record shopping together → no blank teal card fits it, so it is not placed on any card. No existing photo is replaced. If you want it used, I can add a new card such as "Browse a record store with a friend".

No remaining blank teal activity card fits a painting or record photo. The only teal cards left are "Make team-color mocktails", "Near me" and the AI drink-ideas backup, so the painting photo goes to a card that shares a picture and can show blank teal.

## 3. Check
- Screenshots of each changed card in Light and Dark mode, with tap-by-tap directions to find each one.
- All tests pass. Nothing published.

## Technical details
- Resize to 1024×768 JPG, upload with lovable-assets, change only the photo line per card in src/lib/library/shared.ts and src/lib/activity-images.ts.
- Update builtin-images.json fixture and snack-photos-dec5.test.ts (stadium photo on gd-snack-duty, snack table on gd-take-snacks; one test per new photo).
