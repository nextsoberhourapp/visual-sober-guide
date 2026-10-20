# Triggers cleanup (revised)

## What changes for the person
- New devices start with no saved triggers (was "End of day" + "Crowd"). Devices that already saved triggers keep exactly what they have; nothing is cleared or migrated.
- /triggers tiles say "Loneliness" and "Celebration" (were "Lonely" / "Celebrating"). Tiles still only open the same screens as today.
- "Not sure" stays as a Moment choice but is never sent to AI as a trigger.
- Crowd and Social pressure stay as separate choices.
- No change to the AI choice sheet wording. Its line about trigger/feeling tags stays accurate because only fixed tags (now without "Not sure") are sent.

## Rules
1. `defaultProfile.triggers = []`. `loadProfile()` still merges stored data over defaults, so a stored `triggers` array (including "Lonely"/"Celebrating") is returned as-is. A missing field becomes `[]`. There is no write-back or migration.
2. Empty arrays: `rankedFor()` ignores triggers, `whyTags()` uses `.find`/`.length` safely, `triggerTags([])` returns `[]`, and the AI payload builders accept `[]`. Behavior is kept as-is and covered by tests.
3. Shared sanitizer `triggerTags()` in `src/lib/ai-payload.ts` is the only allowlist used by client and server:
   - canonical list: Stress, Loneliness, Boredom, Anger, Relationship problems, Celebration, Social pressure, End of day, Crowd
   - legacy aliases: Lonely -> Loneliness, Celebrating -> Celebration
   - "Not sure" is dropped
   - normalize, then dedupe (["Lonely","Loneliness"] -> ["Loneliness"])
   - typed or free-form text is still dropped
   - The 8-item cap stays.
4. `BUILTIN_TRIGGERS` becomes the canonical list. The UI vocabulary also includes "Not sure", as a Moment-only option outside the AI list. The /moment trigger values keep the existing canonical strings.
5. /triggers privacy is unchanged: tiles are plain links to /pick?k=<category>, /support or /gameday. A tile never saves a trigger, never calls AI, and never puts the trigger name in the URL, a Maps query, timer text or the server.

## Tests (Vitest, existing source/pure-logic style, all provider calls mocked, no real AI)
New file `src/__tests__/triggers-cleanup.test.ts`:
- default profile has `triggers: []`; a missing field loads as `[]`
- stored ["End of day","Crowd"] and ["Lonely","Celebrating"] load unchanged and are never rewritten by load
- `triggerTags(["Lonely","Celebrating","Loneliness"])` -> ["Loneliness","Celebration"]
- `triggerTags(["Not sure"])` -> []; Moment payload with extraTrigger "Not sure" and empty profile triggers -> triggers []
- `triggerTags(["Stress","My boss made me mad"])` -> ["Stress"]
- `whyTags`, `rankedFor` and every AI payload builder work with `triggers: []`
- Crowd and Social pressure both pass separately
- /triggers source: no saveProfile/markLiked/AI/fetch calls; search params are only `k` with category values (quiet/social/creative/outside) or none; no trigger label appears in any `search` or `to`
- /moment: every trigger option except "Not sure" passes `triggerTags`; the "Not sure" option still exists
- existing ai-payload / ai-consent / ai-choice-sheet tests still pass, updated only where they assert the old list

## Out of scope
Loneliness feature, Connection & Belonging, billing, Maps, database, packages, native files, AI consent UI, publishing.

## Exact files
- `src/lib/profile.ts`: default triggers `[]`
- `src/lib/ai-payload.ts`: canonical list, alias map, "Not sure" drop, dedupe after normalize
- `src/routes/triggers.tsx`: tile labels "Loneliness", "Celebration"
- `src/__tests__/triggers-cleanup.test.ts`: new
- `src/__tests__/ai-payload.test.ts`: only if it asserts the old list or the old "Not sure" pass-through
