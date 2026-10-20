# Fix Faith activity photo priority

## Smallest change

Add a faith-only priority branch to `photoFor()` before the existing title-plus-first-step matcher. Do not reorder or change the matching behavior for other categories.

When `cat === "faith"`:
- Default to the existing faith photo for scripture, psalms, prayer, verses, and reflection.
- Allow another existing photo only when the **title** contains a phrase from a small, explicit, finite allowlist (below). This is a separate helper (`faithActionPhoto(title)`), not a generalized version of the existing keyword matcher.
- No broad single-word matching (walk, step, call, car, drive, text, support, someone, church, road). Those words appear metaphorically in faith titles.
- Title-only: the first step can never override the faith photo in this branch. Drink, water, tea, recipe, and kitchen words never displace it.
- Reuse existing imported photos; add no assets.

## Faith exception allowlist (title only, lowercase phrase match)

```text
walk   : "walk outside", "go for a walk", "walk around", "take a walk",
         "prayer walk", "pray while you walk"
drive  : "drive to", "drive somewhere"
support: "call a friend", "call someone", "call your sponsor",
         "text a friend", "text someone", "text your sponsor"
stretch: "stretch", "stretching", "yoga"
gym    : "workout", "work out", "exercise"
animals: "feed your pet", "pet your dog", "pet your cat", "walk the dog", "care for your pet"
art    : "draw", "paint", "sketch", "create art", "make art"
```

Phrases are matched on word boundaries so "Call a friend from church" matches "call a friend". Anything not in this list gets the faith photo.

Must stay faith: "Call on God", "Walk with God", "Take a step of faith", "Faith for the road ahead", "Someone needs prayer", "A quiet church reflection", "Read one short psalm", "Read a verse and sip water".

## Exact files to change

1. `src/lib/activity-photo.ts` — add the faith branch and the finite allowlist helper; non-faith matcher untouched.
2. `src/__tests__/activity-photo.test.ts` — new pure-function Vitest tests comparing results with existing asset imports.

No changes to Picked For You or other callers of `photoFor()`.

## Exact tests

- "Read one short psalm" + first step mentioning water → faith.
- "Read a verse" + first step mentioning tea → faith.
- "Read a verse and sip water" → faith.
- Faith scripture/prayer titles with first steps mentioning drink, recipe, kitchen → faith (parameterized).
- "Call on God" → faith.
- "Walk with God" → faith.
- "Take a step of faith" → faith.
- "Faith for the road ahead", "Someone needs prayer", "A quiet church reflection" → faith.
- Faith reading title with a walking/driving instruction only in the first step → faith.
- "Go for a prayer walk" → walk.
- "Pray while you walk" → walk.
- "Call a friend from church" → support.
- "Text your sponsor a verse" → support.
- "Drive to a quiet church" → drive.
- Faith title with explicit stretch → stretch.
- Non-faith drink activity → mocktails.
- Non-faith coffee and espresso activities → coffee (parameterized).

Run the new test file and the existing suite. No real AI or Maps requests, no packages.

## Unchanged

AI payloads, category assignment, faith consent, activity wording, other categories' photo rules, Maps, billing, privacy, database, packages, native files. No new photos. Preview only after approval; do not publish.
