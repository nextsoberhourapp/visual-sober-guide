# Animals: tighter place-type matching for AI ideas

Only the word-matching for AI outing titles changes. The button, location behavior, Maps privacy and storage, the pet/vibe list, "Show me another" and packages stay as they are.

## New matching order (first match wins, whole words only)
1. shelter / rescue / adopt / adoption → "animal shelter" (wins even when cat or dog is mentioned)
2. "dog park" → "dog park"
3. cat/cats **and** cafe/café both present → "cat cafe"
4. pet store / pet shop → "pet store"
5. aquarium → "aquarium"
6. zoo → "zoo"
7. bird / birds → "bird sanctuary"
8. horse / horses / stable / stables → "horse stable"
9. wildlife → "wildlife center"
10. farm / sanctuary (generic) → "farm animal sanctuary"
11. trail / hike / hiking / walk → "nature trail"
12. cafe/café/coffee → "pet friendly cafe"
13. grooming / groomer → "pet grooming"
14. bakery / treats → "pet bakery"
15. park → "dog friendly park"
16. No match → first type in the usual pet/vibe list (unchanged)

Before matching, the title is lowercased and its accents are removed: `normalize("NFD")`, then strip combining marks (`\p{M}` with the `u` flag). For example "café" becomes "cafe". Each rule then matches whole words only, on the plain-ASCII text, so "education" or "location" never count as "cat". Every result is still checked against `ANIMAL_PLACE_QUERIES`. AI wording is never sent to Maps.

## Technical details
- `src/lib/animals.ts`:
  - Add a small `normalizeTitle()`: lowercase, NFD, strip `\p{M}`.
  - Replace `KEYWORD_QUERIES` with an ordered list of whole-word rules, run on the normalized title.
  - Cat café becomes a two-part check: `\bcats?\b` and `\bcafe\b`, both required.
  - `destinationQueryFor` is otherwise unchanged.
- `src/__tests__/animals-destination.test.tsx`: add tests for:
  - "Animal education center" is not "cat cafe" (falls back to the usual list)
  - "Visit a cat shelter" → "animal shelter"
  - "Bird sanctuary visit" → "bird sanctuary"
  - "Cat cafe afternoon" → "cat cafe"
  - "Cat café afternoon" → "cat cafe"
  - "Café break with your dog" → "pet friendly cafe" (accented café alone, no cat)
  - "See the horses at a stable" → "horse stable"
  - "Visit a wildlife center" → "wildlife center"
  - "Afternoon at a farm sanctuary" → "farm animal sanctuary"
- Run the full test suite and type check. No publish.

## Files that would change
- `src/lib/animals.ts`
- `src/__tests__/animals-destination.test.tsx`
