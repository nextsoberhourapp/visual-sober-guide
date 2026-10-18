# Fix: AI choice sheet never appears (shared hosting bug)

## Verified root cause
- `useAiConsent()` in `src/lib/ai-consent.ts` pushes every caller into `hosts[]`; only `hosts[0]` may show the sheet.
- `SpiritualFlow.tsx` calls `useAiConsent()` (line 228) at mount, but renders `<AiChoiceHost />` only in its final step (line 454), after the tradition step returns early. So the non-visual caller becomes `hosts[0]`, the real host is second, and `ensureAiConsent()` waits with no sheet visible.
- Same pattern (plain `useAiConsent()` plus `<AiChoiceHost />`) exists in Animals, Confidence, Pick, Blueprint, Game Plan, MomentResult and Profile. Guide uses only `AiChoiceHost` + `withAiConsent`. Any of these with conditional host rendering can hit the same bug.

## Fix (shared, not Faith-only)
In `src/lib/ai-consent.ts`:
- `useAiConsent()` becomes a pure state reader: returns `consent` and `aiKey` only. It no longer registers in `hosts[]` and no longer returns `sheetOpen`.
- New `useAiSheetHost()`: the only hook that registers in `hosts[]`, returns `sheetOpen && hosts[0] === id`. Unmount logic kept: when the last host leaves while waiters exist, `settle(false)` (no stranded waiter).
- Safety net: if `ensureAiConsent()` needs the sheet and no host is mounted yet, the request still waits; when a host later mounts it sees `sheetOpen` and shows the sheet immediately (already true once only hosts register).

In `src/components/AiChoiceSheet.tsx`:
- `AiChoiceHost` uses `useAiSheetHost()` for visibility and `useAiConsent()` for the refresh-on-yes logic. Disclosure wording unchanged.

No screen files need edits: they keep calling `useAiConsent()` for `aiKey` and rendering `<AiChoiceHost />`.

## Rules preserved
AI runs only on literal "yes"; "Use AI ideas" stores yes; "Use built-in ideas" stores no, no request; dismiss stores nothing, no request this attempt; Delete Everything (`resetAiConsentMemory`) still clears pending waiters; device-local only; Listen and Find Nearby untouched.

## Tests (`src/__tests__/ai-consent-host.test.tsx`, new)
Rendered with React test renderer/testing utilities already available (fall back to calling hooks via a minimal render helper if no DOM lib is installed; no new packages):
- first-time unanswered user: host shows sheet when a request starts
- request waits while unanswered
- Use AI ideas resolves waiter and AI call runs
- Use built-in ideas resolves, no AI call, stores no
- dismiss stores nothing
- several plain `useAiConsent()` consumers mounted before the host cannot take hosting; host still shows sheet (Faith scenario: consumer first, host mounted later)
- unmounting the last host resolves waiters false (no stranded waiter)
Existing `ai-consent.test.ts` kept passing.

## Verification
- Full `bunx vitest run` and `bunx tsgo --noEmit`.
- Playwright in preview, fresh storage: Faith & Quiet choose tradition and option, sheet appears (no endless loading); also check Animals, Confidence, Moment, Pick, Blueprint, Game Plan, Guide each show the sheet on first AI use.

## Exact files that would change
- `src/lib/ai-consent.ts`
- `src/components/AiChoiceSheet.tsx`
- `src/__tests__/ai-consent-host.test.tsx` (new)

Not touched: disclosure wording, Maps, Animals destinations, Stories, Flex, theme, payments, privacy pages, packages. No publish.
