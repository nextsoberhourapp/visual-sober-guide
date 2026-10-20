# Fix Faith activity photo priority

## Smallest change

Add a faith-only priority branch to `photoFor()` before the existing title-plus-first-step matcher. Do not reorder or change the matching behavior for other categories.

When `cat === "faith"`:
- Default to the existing faith photo for scripture, psalms, prayer, verses, and reflection.
- Allow an existing, more specific photo only when the **title itself explicitly names the physical activity**: walking/steps, driving/transportation, calling/texting/support, or another concrete action already represented by the existing photos, such as stretching, exercising, animal care, or creating art.
- Use whole-word/action-phrase checks for these exceptions, not incidental substring matches or broad context words such as “quiet,” “church,” “someone,” or “car.” Reuse existing imported photos; add no assets.
- Do not use incidental drink/kitchen words in the first step to select a different photo. In this faith-only branch, first-step text cannot override the title/category priority.
- Drink, water, tea, recipe, and kitchen mentions do not displace the faith photo for a faith reading/prayer/reflection activity.

Examples:
- “Read one short psalm” + a water-related first step → faith.
- “Read a verse and sip water” → faith.
- “Pray while you walk” → walk.
- “Call someone from church” → support.
- “Drive to a quiet church” → drive.

## Exact application/test files to change

1. `src/lib/activity-photo.ts` — add the narrowly scoped faith priority branch using existing assets; leave the non-faith matcher untouched.
2. `src/__tests__/activity-photo.test.ts` — new pure-function Vitest regression tests comparing returned photos with the existing asset imports.

No changes are needed to Picked For You or other callers of `photoFor()`.

## Exact tests

- Faith title “Read one short psalm,” first step mentioning water → faith photo.
- Faith title “Read a verse,” first step mentioning tea → faith photo.
- Faith title “Read a verse and sip water” → faith photo.
- Faith scripture/prayer titles with first steps mentioning drink, recipe, or kitchen → faith photo (parameterized cases).
- Faith reflection title with no explicit physical action → faith photo.
- Faith title “Pray while you walk” → walk photo.
- Faith title “Call someone from church” → support photo.
- Faith title explicitly texting a support person → support photo.
- Faith title “Drive to a quiet church” → drive photo.
- Faith title explicitly stretching → stretch photo, confirming another physical-action exception.
- Faith reading title with only an incidental walking instruction in its first step → faith photo, confirming that incidental first-step actions cannot override title priority.
- Non-faith drink activity → mocktail photo.
- Non-faith coffee and espresso activities → coffee photo (parameterized cases).

Run the new test file and the existing regression suite. No real AI or Maps requests, no packages, and no manual build/typecheck commands.

## Unchanged

AI payloads, category assignment, faith consent, activity wording, other categories’ photo rules, Maps, billing, privacy, database, packages, and native files. No new photos. Preview only after approval; do not publish.

This is a plan only. No application code or assets have been edited.