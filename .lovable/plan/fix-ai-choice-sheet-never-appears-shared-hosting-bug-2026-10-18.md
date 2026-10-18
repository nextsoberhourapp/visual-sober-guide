# Fix: AI choice sheet never appears (shared hosting bug)

## Verified root cause
- `useAiConsent()` in `src/lib/ai-consent.ts` pushes every caller into `hosts[]`; only `hosts[0]` may show the sheet.
- `SpiritualFlow.tsx` calls `useAiConsent()` (line 228) at mount, but renders `<AiChoiceHost />` only in its final step (line 454), after the tradition step returns early. So the non-visual caller becomes `hosts[0]`, the real host is second, and `ensureAiConsent()` waits with no sheet visible.
- Same pattern (plain `useAiConsent()` plus `<AiChoiceHost />`) exists in Animals, Confidence, Pick, Blueprint, Game Plan, MomentResult and Profile. Guide uses only `AiChoiceHost` + `withAiConsent`. Any of these with conditional host rendering can hit the same bug.

## Fix (shared, not Faith-only)
In `src/lib/ai-consent.ts`:
- `useAiConsent()` stays a non-host state reader: returns `consent` and `aiKey` only, subscribed to the shared store. It never registers in `hosts[]` and no longer returns `sheetOpen`.
- Host registration and visibility move into plain, React-free functions in the same file: `registerSheetHost(): id`, `unregisterSheetHost(id)` (when the last host leaves while waiters exist, `settle(false)`, so no waiter is stranded), `isSheetVisibleFor(id)` = `sheetOpen && hosts[0] === id`, plus the existing `subscribe`/`version` store.
- New `useAiSheetHost()`: a thin wrapper. It MUST subscribe to the same shared listener/version state using the same server-rendering-safe form as `useAiConsent()`, with the server snapshot argument: `useSyncExternalStore(subscribe, () => version, () => 0)`. Never the two-argument form. So when `ensureAiConsent()` sets `sheetOpen = true` and calls `emit()`, the mounted `AiChoiceHost` re-renders immediately and shows the sheet, and server rendering and hydration stay safe (the server snapshot never shows the sheet). It registers/unregisters only as the visual host, in an effect that runs only in the browser, and returns `isSheetVisibleFor(id)`. A host that mounts after a request has already started sees the open sheet. The source check also confirms the three-argument call.
- Safety net: if `ensureAiConsent()` needs the sheet and no host is mounted yet, the request waits; when a host later registers it sees `sheetOpen` and shows the sheet immediately.

In `src/components/AiChoiceSheet.tsx`:
- `AiChoiceHost` uses `useAiSheetHost()` for visibility and `useAiConsent()` for the refresh-on-yes logic. Disclosure wording unchanged.

No screen files need edits: they keep calling `useAiConsent()` for `aiKey` and rendering `<AiChoiceHost />`.

## Rules preserved
AI runs only on literal "yes"; "Use AI ideas" stores yes; "Use built-in ideas" stores no, no request; dismiss stores nothing, no request this attempt; Delete Everything (`resetAiConsentMemory`) still clears pending waiters; device-local only; Listen and Find Nearby untouched.

## Tests (`src/__tests__/ai-consent-host.test.ts`, new)
No UI test packages are installed (no testing-library, test renderer, jsdom, happy-dom, Playwright test runner), and none will be added. Tests use existing Vitest plus the shared fake-storage helper, calling the React-free store functions directly and checking `subscribe` listener calls for state changes. A source check confirms `useAiConsent` never calls `registerSheetHost` and `useAiSheetHost` uses `useSyncExternalStore`. Tests prove:
- ordinary `useAiConsent` consumers never register as visual hosts
- a host registered after `ensureAiConsent()` is already waiting sees the open sheet (Faith scenario)
- `emit()`/state changes notify subscribers, so the host updates
- the request waits while unanswered
- yes resolves the waiter and allows AI
- no resolves without AI and stores no
- dismiss stores nothing
- last-host unregister resolves pending waiters false; no waiter remains stranded
Existing `ai-consent.test.ts` kept passing.

## Verification
- Full `bunx vitest run` and `bunx tsgo --noEmit`.
- Browser check using the sandbox's existing Python Playwright tool (already available; nothing added to the project), fresh storage: Faith & Quiet choose tradition and option, sheet appears (no endless loading); also check Animals, Confidence, Moment, Pick, Blueprint, Game Plan, Guide each show the sheet on first AI use.

## Exact files that would change
- `src/lib/ai-consent.ts`
- `src/components/AiChoiceSheet.tsx`
- `src/__tests__/ai-consent-host.test.tsx` (new)

Not touched: disclosure wording, Maps, Animals destinations, Stories, Flex, theme, payments, privacy pages, packages. No publish.
