# Item 2 — Server-side fixed-choice enforcement (no publish)

Only `src/lib/ai-payload.ts` and `src/__tests__/ai-provider-boundary.test.ts` change. No other files are needed.

## Findings that shape the fix
- Moment and Game Plan both reach the provider through the same server sanitizer, `sanitizeAdventuresInput` in `src/lib/ai-payload.ts`. Today `place`, `urge`, `alcoholNear`, `supportTone` pass through `shortChoice()` (any string up to 40 chars).
- Game Plan is the only caller that sends `cat: "gameday"` (already allowlisted), so the server can tell the two apart without new fields.
- Game Plan's crew choice is never sent as text: the screen converts it to `social` = `"alone"` or `"with people"`, which is already checked against the fixed `SOCIAL` list. No change needed there; the test will cover it.
- Game Plan always sends `supportTone: "keep me distracted"`; it has no `urge`.

## 1. Moment allowlists (copied exactly from `src/routes/moment.tsx`)
- place: "home alone", "with friends who are drinking", "a restaurant or bar", "at work", "a hotel or traveling", "in my car", "somewhere else"
- urge: "mild", "strong", "very strong", "out of control"
- alcoholNear: "yes, it is right here", "no", "someone is offering it to me", "I already started drinking"
- supportTone: "gentle", "straight talk", "spiritual", "keep me distracted"
- trigger: unchanged, existing built-in trigger allowlist

## 2. Game Plan allowlists (copied exactly from `src/routes/game-plan.tsx`), used when `cat === "gameday"`
- place: "at the stadium or arena", "at a sports bar", "at a watch party", "watching at home", "at a restaurant", "tailgating outside"
- crew → social: existing `SOCIAL` list ("alone", "people", "with people")
- alcoholNear: "everyone around me is drinking", "a few people are drinking", "nobody is really drinking", "I already started drinking"
- supportTone: "keep me distracted" (the one value the screen sends)
- urge: Game Plan has none, so it is always dropped on gameday requests

Shared-sanitizer safety check: Before editing, confirm that no non-Moment, non-Game-Plan caller currently sends place, urge, alcoholNear, or supportTone. If another caller does, STOP and report it rather than applying the Moment allowlists to that caller unintentionally. The shared SOCIAL list is left unchanged in this phase.

## 3. Invalid or tampered values
Replace `shortChoice()` with exact-match `pickOrNull()` against the matching list. A missing, unknown, altered, or wrong-screen value becomes `null`, and the prompt already leaves out null lines. Nothing gets trimmed, case-folded, or mapped to the nearest option. No new fallback content.

## 4. Provider-boundary tests (extend the existing file)
Using the real handler with the mocked gateway fetch, and checking the final outbound body:
- Moment: tampered sentinel strings for place/urge/alcoholNear/supportTone → none appear; a request built from valid button values → each value appears.
- Game Plan (`cat: "gameday"`): tampered place/alcoholNear/supportTone/social → none appear; valid values pass through; a Moment-only value (for example urge "strong") sent on a gameday request is dropped.

## 5. Checks and report
`bunx vitest run`, `bunx tsgo --noEmit`, and ESLint on the two changed files only. Then report items 1–9 and stop. Nothing gets published, deployed, built, or changed outside this scope.
