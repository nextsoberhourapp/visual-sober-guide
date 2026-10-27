# Listen failure on Samsung Preview: origin check findings

Read-only. No code, settings or audio changed. No paid audio made.

## Findings
1. **Current allowed list** (`src/lib/rate-limit-core.ts`, `ALLOWED_ORIGINS`):
   - https://www.nextsoberhourapp.com
   - https://nextsoberhourapp.com
   - https://visual-sober-guide.lovable.app
   - https://id-preview--a41c1ac2-….lovable.app
   - https://project--a41c1ac2-….lovable.app
   - https://project--a41c1ac2-…-dev.lovable.app
2. **`https://preview--visual-sober-guide.lovable.app` is NOT on the list.** The check compares exact origins, with no wildcards, so it returns "reject".
3. **Logs:** a rejection logs `VOICE_ORIGIN_REJECTED` and returns 403. The log tool keeps only the last hour, and it shows no voice entries in that window. The Samsung test happened earlier, so the logs can neither confirm nor rule it out.
4. **Does it explain the failure?** Very likely, yes, by code path. Chrome sends `Origin: https://preview--visual-sober-guide.lovable.app` on the Listen request. The server rejects it before it contacts ElevenLabs, and the app then shows "Try again" with no spinner, which matches what you saw. This is confirmed from the code, not from a log. The live sites (nextsoberhourapp.com and the Android app) are on the list and are not affected by this cause.

## Smallest change (after approval)
- Add one line to `ALLOWED_ORIGINS`: `"https://preview--visual-sober-guide.lovable.app"`.
- Leave everything else as it is: exact matching, the `null`-origin reject, the both-headers-absent allow for Android WebView, the dev-only localhost rule, rate limits (fail closed), the 900-character cap, no-store headers and ElevenLabs settings.
- No other files change. No publish.

## Regression tests (`src/__tests__/rate-limit.test.ts`)
- The exact new origin gets "allow", from either an Origin or a Referer header.
- These are rejected:
  - `http://preview--visual-sober-guide.lovable.app` (http)
  - `https://preview--visual-sober-guide.lovable.app.evil.com`
  - `https://evilpreview--visual-sober-guide.lovable.app`
  - `https://preview--other-app.lovable.app`
  - `https://x.preview--visual-sober-guide.lovable.app`
  - `https://preview--visual-sober-guide.lovable.app:8443`
  - `null`
- The existing tests for unknown origins and the `lovableproject.com` reject still pass.
- Voice handler test: the new origin is not 403 (ElevenLabs is mocked), and an unlisted origin is still 403 with no ElevenLabs call.
- Then run the full suite and the type check.

## Verification after the fix
On the Samsung, open the same Preview address and go Do → Outside → 15 min → Walk the block → LISTEN. This makes one short paid clip, so it happens only when you tap it.
