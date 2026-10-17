# Privacy Phase — Verification/Correction Pass (no publish)

Scope: verification plus the smallest fixes needed for the 8 items below. No new features, no Dating & Confidence cards, no publish/deploy/Android build/billing/Privacy Policy/Play Console/native/package changes.

Dating & Confidence is **not blocked**. The neutral AI-off and AI-unavailable states that were already approved count as its fallback.

## 1. Complete AI caller inventory (read-only)
Search the whole project (`src/`, `supabase/`, config) for:
- gateway/provider URLs (`ai.gateway.lovable.dev`, `generativelanguage`, `openai`, `anthropic`, `/v1/`)
- SDK imports (`ai`, `@ai-sdk/*`, `@google/*`)
- `LOVABLE_API_KEY` or any other AI key or environment variable
- raw `fetch` calls and wrapper helpers that reach a provider

If the search matches the existing 9 calls, report "inventory proven". If it finds any other caller, report it and **STOP on that issue**.

## 2. Exact outbound field inventory (read-only)
For each request type (Adventures/Pick/Blueprint/Game Plan/Moment/Faith & Quiet, Animals, Confidence x2, Guide):
- list each field sent to the provider, labeled FIXED-CHOICE or FREE-TEXT
- trace each field back to the UI control or stored value it comes from, with file:line. This covers `place`, `urge`, `alcoholNear`, `supportTone`, `interests`, every Faith/Quiet field, every Confidence profile field, and every Animals field

No labels based on field names alone.

## 3. Provider-boundary test
Add tests next to the existing privacy tests that:
- call the real server-function handler path for each request type
- mock the actual gateway fetch/provider call and capture the final outbound body
- verify removed legacy fields are absent according to the approved rules for that request type

Specifically:
- `cause`, `intimacy`, `liked`, `rejected`, and `seen` must not reach the provider from any request where they were removed by this Privacy Phase
- `mood` must not reach the provider from Adventures or Animals
- if any other request type currently forwards `mood`, REPORT which one and why and STOP on that issue rather than changing it
- faith-only fields must not reach the provider from any non-faith, missing-type, unknown-type, or secular request
- the valid explicit Faith reading request may forward only the approved Faith fields

Also test:
- missing request type → no faith-only fields forwarded
- unknown request type → no faith-only fields forwarded

Inspect the final mocked provider request body, not only an intermediate sanitized object or source-code text.

## 4. Delete Everything and consent state
- Add a test for this sequence in one session: set yes → authorized → wipe → `nsh.ai-consent` is gone → the in-memory guard says not-authorized right away → the next AI call sends nothing until the person chooses yes again.
- Check that every in-memory consent holder (module state, hook state, mounted Profile row) resets.
- If the fix needs any edit to `wipe.ts`, **STOP and report first**.

## 5. In-flight requests
- Check how each AI caller behaves if the person leaves while a request is already running.
- Where a caller's existing code makes it easy, add an unmount guard (ignore late results) or an AbortController, inside that caller's file only.
- If a fix would need new files or a wider architecture change, report it instead of making it.
- The report will state that cancelling on the device does not guarantee the provider stops processing a request that already reached the server.

## 6. Guide failure wording
- Consent not yes → the offline reply may include "Turn on AI ideas in You".
- Consent yes but AI fails, is offline, or times out → the offline reply must not include that line.
- Add or update a test that checks both cases. If the current code mixes them up, make the smallest fix in the Guide caller.

## 7. roadmap.md
Revert only the lines this Privacy Phase added or changed, judged against the pre-phase commit. Leave everything else in the file as it was.

## 8. ESLint attribution
- Run ESLint on each edited existing file at the pre-phase commit and at the current state, then compare.
- Fix only problems this phase introduced. Report pre-existing ones and leave them alone. No broad formatting or cleanup.

## Checks
- `bunx vitest run`
- `bunx tsgo --noEmit`
- ESLint on the changed implementation and test files

Then send a short report covering items 1–8, and STOP.
