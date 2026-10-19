# Google Maps Speed Pass 1 (with added requirements)

Goal: fewer photo calls and smaller results per screen, with the same places in the same order. No new sort, no new caching.

## Server: `src/lib/nearby.functions.ts` (`findNearby` only)

Input schema (validated):
- `lat`, `lng`, `query` (2-120), `radiusMeters` (500-50000, default 16000): unchanged
- `resultLimit`: integer, min 1, max 9, default 9
- `includePhotos`: boolean, default true

Outbound Google body is built explicitly from validated fields only. Nothing from the input is spread into it:
```text
{ textQuery: query, openNow: true, maxResultCount: 12,
  locationBias: { circle: { center: { latitude: lat, longitude: lng }, radius: radiusMeters } } }
```
`maxResultCount` stays 12.

Order of steps (same as today, but the limit is now a setting):
1. Keep Google's order. No sort.
2. Remove blocked places (by type and by name). Unchanged.
3. Take the first `resultLimit` survivors. This replaces today's fixed `slice(0, 9)`.
4. Look up photos only when `includePhotos` is true, and only for those survivors.

Photo failure behavior stays the same: if a lookup returns non-OK, has no photo link, or throws, `photo` and `photoMeta` are null and the place is still returned.

### Final Search field masks
`includePhotos === true` uses today's mask, unchanged:
```text
places.id,places.displayName,places.formattedAddress,places.location,
places.nationalPhoneNumber,places.currentOpeningHours.openNow,
places.currentOpeningHours.weekdayDescriptions,places.priceLevel,places.rating,
places.primaryTypeDisplayName,places.types,places.googleMapsUri,places.websiteUri,
places.attributions,places.photos.name,places.photos.authorAttributions,
places.photos.googleMapsUri
```
`includePhotos === false` uses the same mask minus only `places.photos.name`, `places.photos.authorAttributions` and `places.photos.googleMapsUri`:
```text
places.id,places.displayName,places.formattedAddress,places.location,
places.nationalPhoneNumber,places.currentOpeningHours.openNow,
places.currentOpeningHours.weekdayDescriptions,places.priceLevel,places.rating,
places.primaryTypeDisplayName,places.types,places.googleMapsUri,places.websiteUri,
places.attributions
```
Exported as `SEARCH_FIELD_MASK` (unchanged) and a new `SEARCH_FIELD_MASK_NO_PHOTOS`. `DETAILS_FIELD_MASK` and `getPlaceDetails` are not changed.

**Pricing impact:** dropping the photo fields alone is not expected to lower the Text Search billing tier, because phone, hours, rating, price and website already put the request in a higher tier. The saving is that `includePhotos === false` makes zero Place Photo media requests. Today Blueprint can make up to 9 photo calls per search.

## Screens (each passes its options and adds them to its query key)

| Screen | resultLimit | includePhotos | Key (first name unchanged) |
|---|---|---|---|
| Animals | 3 | true | `["nearby", lat, lng, query, 3, true]` |
| Confidence | 3 | true | `["confidence-nearby", lat, lng, query, 3, true]` |
| Blueprint | 2 | false | `["nearby", lat, lng, NEARBY_QUERY, 2, false]` |
| Nearby / Meetings | 9 | true | `["nearby", lat, lng, query, 9, true]` |

- Nearby keeps its 3-at-a-time pages and SHOW ME ANOTHER exactly as they are.
- Blueprint keeps its existing `.slice(0, 2)` as a harmless safeguard.
- All screens keep `mapsQueryOptions` (staleTime 0, gcTime 0, refetchOnMount "always"). No new key names, nothing new saved to the phone.

## Tests (all Google calls mocked, `fetch` stubbed)

New file `src/__tests__/maps-speed.test.ts`:
- Fixture: 12 Google candidates where #1, #2 and #4 are blocked (a bar type, a "Tavern" name, a liquor store).
- `resultLimit: 3`: the blocked ones are gone, the result is candidates #3, #5, #6 in Google's order, and there are exactly 3.
- `resultLimit: 9` with 9 or more survivors: 9 are returned in order. With fewer survivors, all of them are returned.
- Outbound body: `maxResultCount === 12`, the expected locationBias/openNow/textQuery, and no extra keys (an extra input field such as `foo` is not forwarded).
- `includePhotos: true`: the header carries the full mask, and photo media calls equal the number of returned places.
- `includePhotos: false`: the header carries the no-photo mask, and there are 0 media calls.
- One photo lookup fails (non-OK, then a throw case): that place is still returned with `photo` and `photoMeta` null, the search status is "ok", and the other places keep their photos.
- Defaults: when the options are left out, the screen gets 9 results and photos are looked up. `resultLimit` of 0, 10 or 2.5 is rejected.

Additions to `src/__tests__/maps-cache.test.ts`:
- Keys with the extra values (`["nearby", "42.33", "-83.05", "dog park", 3, true]`, the same for `confidence-nearby`, and `[…, 2, false]`) are rejected by `shouldPersistQuery()`.
- The same keys are removed by `dropRestoredMapsQueries()`, and a `moment` entry stays.
- `mapsQueryOptions` still has staleTime 0, gcTime 0 and refetchOnMount "always".

Then run the full test suite and the type check.

## Exact files
Application:
- `src/lib/nearby.functions.ts`
- `src/routes/animals.tsx`
- `src/routes/confidence.tsx`
- `src/routes/blueprint.tsx`
- `src/routes/nearby.tsx`

Tests:
- `src/__tests__/maps-speed.test.ts` (new)
- `src/__tests__/maps-cache.test.ts`

If the work needs any other application file, I stop and report before changing it. These are not touched: packages, database, privacy pages, AI consent, AI payload, billing, native code, `getPlaceDetails`, `maps-query.ts` and `query-persist.ts`. Nothing is published, deployed or built for Android.
