# Google Maps saved spots / cache / Listen review (read-only report)

Nothing was changed. No files besides this report, and no publish, Play Console, privacy page, billing, AI, database or package changes.

## A. VERIFIED CURRENT BEHAVIOR

**1. Saved sober spots** (`src/lib/spots.ts`, written only from `src/routes/nearby.tsx`)
- Kept in phone storage under `nsh.savedSpots`, up to 40 spots. It is never sent to the server or to AI. The AI payload tests use a fake saved-spots value to prove this.
- Each spot stores these fields from Google Places: `id` (place ID), `name`, `photo` (a Google photo URL), `address`, `phone`, `mapsUri`, `website`, `description` (place type).
- How long they last: **forever**, until the user removes the spot or uses Delete Everything (which clears every `nsh.` key).
- Also: the TRY THIS / NOT THIS buttons in `nearby.tsx` store the **place name** in `profile.liked` / `profile.rejected`, forever. Animals stores its own idea IDs, not Places data.

**2. Nearby results cache**
- Find Nearby, Animals and Blueprint share the cache key `"nearby"`: fresh for 10 min, kept in memory for 60 min. Confidence uses `"confidence-nearby"`: fresh for 10 min, kept in memory for 5 min (the default).
- **Both keys are also written to phone storage** (`nsh.query-cache`, `src/lib/query-persist.ts`) and survive a reload for up to **1 hour**.
- Contents: up to 9 places with name, type, address, distance, phone, today's hours, price, rating, photo URL, Maps link, website and place ID. The key holds coordinates rounded to 2 decimals (about 1 km) and the search term.

**3. Maps content and Listen: VERIFIED NO**
- `nearby.tsx` and `animals.tsx` have no Listen buttons near place cards.
- Blueprint's "Read my plan aloud" text (`blueprint.tsx` lines 199–207) is made from ideas, a drink, a contact and "Ride home". The 2 nearby places are shown but are not in that text.
- Confidence speaks only the AI challenge and help lines (lines 285, 340), not places.
- **Future risk:** Blueprint builds the spoken text in the same component that shows places. Adding places to `planText` would send Maps content to ElevenLabs.

**4. What the user sees before location is requested**
- Find Nearby: "Show me real places close by. We only use your location to find verified spots near you." [USE MY LOCATION]
- Animals: "Location is only used to find verified places near you." [USE MY LOCATION]
- Confidence: a single button, "Find real ones near me", with no notice.
- Blueprint: no prompt. It uses location silently **only if permission was already granted**, then searches.
- None of these says that the exact location and search term go through our server to Google Maps Platform.

**5. Search terms sent to Google**
- Find Nearby ideas: comedy club, museum, art gallery, live music venue, open mic, bowling alley, roller skating rink, arcade, escape room, pottery or art class, dessert shop, coffee shop, park, climbing gym, bookstore, night market.
- **Meetings mode (`/nearby?k=meetings`): AA meeting, NA meeting, SMART Recovery meeting, recovery support group, church recovery meeting, community center support group.** These reveal recovery or addiction interest, and the church one also suggests faith.
- Blueprint: "fun things to do tonight, coffee, park, activities".
- Confidence: museum, art class, trivia night, bookstore event, cooking class, comedy club, live jazz club, dance class, open mic night, bowling alley, skating rink, hiking group meetup, climbing gym, recreational sports league.
- Animals: animal shelter, aquarium, zoo, cat cafe, wildlife center, farm animal sanctuary, horse stable, bird sanctuary, dog park, pet store, dog friendly park, pet friendly cafe, nature trail, pet bakery, pet grooming, hiking trail.

## B. POSSIBLE MAPS TERMS / PRIVACY ISSUES (owner/legal to confirm)
1. Google's Maps terms generally allow keeping a **place ID** indefinitely but limit caching of other Places content. Keeping name, address, phone, website, photo URL and type forever in saved spots looks **inconsistent**. Place names kept forever in liked/rejected look the same.
2. Photo URLs from Places are short-lived and are not meant to be stored.
3. The 1-hour cache on the phone (in memory and in storage) is short. Whether it is allowed is **NOT VERIFIED** against the current Maps service terms.
4. Meetings searches send recovery-related terms with exact location to Google, which acts as an independent controller. The current location notices do not say this.
5. Blueprint can send location without a fresh tap, relying on earlier permission.

## C. SMALLEST SAFE CODE CHANGES TO CONSIDER (not done)
1. **Saved spots:** keep only `id` (place ID) plus the user's own label if wanted. When the saved list opens, fetch current details through the server using that place ID, with a small field mask and a short cache. **Existing spots:** on first load, rewrite each one to `{id}`. The list stays, and details refresh on view. No user action is needed.
2. **Liked/rejected:** stop storing place names from Find Nearby. Store the place ID, or nothing, and remove existing Places names when the app loads.
3. **Cache:** take `"nearby"` and `"confidence-nearby"` out of the stored-cache list so results live in memory only, keeping the current 10/60-minute timing. Shorten it if the terms require.
4. **Location notice:** one line before USE MY LOCATION on Find Nearby, Meetings, Animals and Confidence: "Your exact location and the search go through our server to Google Maps." For Blueprint, show the same line, or require a tap.
5. **Listen guard:** a code comment or test so that Blueprint's spoken text never includes place fields.

## D. DATA SAFETY / PRIVACY POLICY CONSEQUENCES
- Data Safety: Precise location remains CANDIDATE YES. Search terms (including recovery meetings) likely add to Health info or App activity: CANDIDATE. On-phone saved spots are not "collected", since they never leave the device.
- Privacy Policy: should add that meeting searches can reveal recovery interest to Google, that Google acts as an independent controller (with a link to Google's Privacy Policy), and that place details are refreshed rather than stored, if C1 is done.

## E. FILES THAT WOULD CHANGE IF A FIX IS LATER APPROVED
- `src/lib/spots.ts`: the saved-spot shape and migration.
- `src/routes/nearby.tsx`: saving, liked/rejected, notice line, saved-list refresh.
- `src/lib/nearby.functions.ts`: a new place-details-by-ID server function.
- `src/lib/query-persist.ts`: remove the two Maps keys from storage.
- `src/routes/animals.tsx`, `src/routes/confidence.tsx`, `src/routes/blueprint.tsx`: notice line or tap.
- `src/lib/profile.ts`: only if liked/rejected cleanup needs a helper.
- Tests: a new test next to `src/__tests__/` for the spot migration and for no Maps keys being stored.

STOP. No changes were made.
