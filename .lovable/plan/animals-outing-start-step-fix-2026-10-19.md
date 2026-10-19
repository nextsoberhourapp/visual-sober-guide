# Animals outing start-step fix

## Scope
Plan only. No application code changes, package additions, or publishing until implementation is explicitly approved.

## Behavior
- For every AI-generated Animals idea with `where === "out"`, replace the displayed AI `firstStep` with: **“Pick your destination or route first. Need a place? Tap FIND ONE NEAR ME below.”** This appears in the existing START HERE area, even if the AI provides no step or suggests travelling.
- For AI-generated ideas with `where === "home"`, preserve the AI `firstStep` exactly as today, including the existing behavior when it is absent.
- Built-in cards retain their current behavior. Apply the replacement only when converting AI ideas into display cards, not to the combined deck.
- FIND ONE NEAR ME stays directly below TRY THIS. Its current scroll/focus destination handoff is unchanged; location remains requested only by USE MY LOCATION after the existing notice.

## Exact application/test files that would change
1. `src/lib/animals.ts` — add a small pure helper that selects the display step for an AI Animals idea: deterministic destination-first text for out, original step for home. Do not modify destination matching or preference rotation.
2. `src/routes/animals.tsx` — use that helper only in the AI-to-card conversion instead of copying `a.firstStep` directly. Keep the existing START HERE rendering, built-in lists, buttons and Maps handlers unchanged.
3. `src/__tests__/animals-destination.test.tsx` — extend the existing tests for the display-step rule and preserve the destination/geolocation checks.

No changes to `src/lib/animals.functions.ts`: optional prompt hardening is omitted to keep this a display-only fix. The UI rule works regardless of what the AI returns.

## Verification after approval
- Test an AI home idea with a concrete step and confirm that exact step is preserved.
- Test out ideas with “drive somewhere”, “head out”, “head toward a path” and “go for a drive”; confirm none becomes the displayed step and each resolves to the deterministic handoff text.
- Test an out idea with no AI step; confirm the deterministic handoff still appears.
- Confirm the route applies the helper only to AI cards, leaving built-in behavior intact.
- Retain checks that FIND ONE NEAR ME is present for out cards, that its handler does not request geolocation, and that the location notice precedes USE MY LOCATION.
- Run the full Vitest suite. Use the platform’s automatic TypeScript/code check; inspect its results before reporting completion. Do not run an Android build or add packages.
- With existing Python Playwright tooling, verify a controlled AI-out response displays the destination-first step rather than raw travel wording, the destination button remains directly below TRY THIS, and no location request occurs without USE MY LOCATION. Verify a controlled home response still displays its AI step. No real Maps request is needed.
- Lock the pairing in tests: an AI `out` card has both the exact START HERE text and the exact button label **“FIND ONE NEAR ME”**; an AI `home` card has neither, and keeps its AI step. The existing `"home" | "out"` schema is not expanded.
- Verification is self-contained: AI responses are mocked or controlled; no real AI, provider or Maps calls are made for these tests.

## File limit
Only `src/lib/animals.ts`, `src/routes/animals.tsx` and `src/__tests__/animals-destination.test.tsx` may change. If any other file needs changing, stop and report before editing. Explicitly untouched: `src/lib/ai-payload.ts`, `src/lib/ai-consent.ts`, `src/components/AiChoiceSheet.tsx`, `src/lib/animals.functions.ts`, Maps code, privacy pages, packages.

## Completion report
State the exact final START HERE text, the exact button label, files changed, and test/type-check results. Nothing published or deployed.

## Unchanged
Maps privacy/storage, destination query matching, Show me another, pet/vibe rotation, geolocation behavior, packages, AI disclosure wording, Maps speed, and all other features remain unchanged. No publish or deploy.