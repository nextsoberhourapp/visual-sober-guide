# Feasibility check — refinements to the S1/S2/S3 rate-limit fix (READ-ONLY, Oct 24, 2026)

Nothing was edited, built or published. Approving this changes nothing.

## Verdict: FEASIBLE WITH SIMPLER DESIGN

## Answers

**1. Trusted client-IP header.** The server runs on Cloudflare Workers, so the edge sets `CF-Connecting-IP` and the caller cannot spoof it when traffic reaches the worker through Cloudflare. No code reads any IP header today. Lovable doesn't document this header for its hosting, so confirm it with one live request before relying on it. Fallback: if it's missing, treat the caller as one shared "unknown" bucket. Never trust `X-Forwarded-For`, which the caller controls.

**2. Database counter without packages.** Yes. Lovable Cloud is already on, and the server already uses the admin database client (`beta.functions.ts`, `analytics.functions.ts`). An atomic counter takes one SQL function (`INSERT ... ON CONFLICT DO UPDATE ... RETURNING count`) called through `.rpc()`. Row security on, with no policies for visitors, means server-only access. No new package is needed.

**3. Scheduled cleanup.** Yes. The database's built-in scheduler can run one daily SQL-only delete of old rows; no outside service is needed. A simpler option needs no schedule at all: key rows by time window and delete expired rows inside the same counter function (cheap, bounded).

**4. Hashing the IP.** Yes. `node:crypto` (`createHmac`) already works on this server (`beta.functions.ts` uses `createHash`). `SESSION_SECRET` already exists, but a separate new secret is cleaner so rotating sessions doesn't reset limits. Either way, no package is needed.

**5. IPv6 /64 grouping.** Yes, with a small hand-written function: expand `::`, keep the first 4 groups. Nothing built in does it, and it needs a unit test. IPv4 stays as is.

**6. Origin/Referer from the Android app.** The Android app loads `https://www.nextsoberhourapp.com` directly (`capacitor.config.ts`, `server.url`, scheme https), so its calls to the site are same-site and should send `Origin: https://www.nextsoberhourapp.com`. The preview (`id-preview--…lovable.app`) and `visual-sober-guide.lovable.app` must also be allowed. Some Android WebViews leave out Origin on same-origin POSTs; I can't tell that from the code, so a real-phone test is required. If Origin is missing, check Referer next, and fall back to allowing the request but rate-limiting it. Never hard-block a missing header.

**7. Automatic retries today.**
- Every AI call made through a list screen (Pick, Moment, Blueprint, Game Plan, Animals, Confidence challenge and quick help) sets `retry: false`.
- Every Maps call (Nearby, place details, Animals, Confidence, Blueprint) uses the shared Maps settings, which also set `retry: false`.
- Guide/companion and voice are plain one-shot calls, not list queries, so there are no retries.
- The app-wide default is `retry: 1`, but none of the affected calls uses it.
- Result: a limit message will not trigger automatic repeat calls.

**8. Current server-side input limits.**

| Field | Limit |
|---|---|
| Guide | at most 3 messages, each cut to 2,000 characters (trimmed, not rejected) |
| Voice | text 1–2,500 characters (rejected above); the app splits speech into pieces of about 900 |
| Maps query | 2–120 characters |
| placeId | 1–512 characters |
| radius | 500–50,000 meters, default 16,000 |
| Results | 1–9 |
| maxDistanceMiles | 0.5–50 |
| Latitude/longitude | any number (no range check) |

**9. Returning 429 + Retry-After.**
- Voice is a plain server route, so it can return 429 with `Retry-After` cleanly; the app already shows "voice unavailable" on any error.
- The AI and Maps server calls return objects, not HTTP responses. The clean option is the existing pattern: return `error: "busy"` (AI screens already show a busy state for this) plus a `retryAfter` field. A real HTTP 429 there would surface as a thrown error rather than the busy state.
- So: real 429 for voice, the existing "busy" result for AI and Maps. No screen changes are needed, except that Maps needs a "busy" status added to its existing status values.

**10. New table / migration.** Yes, one migration: a table `rate_limits(bucket text, window_start timestamptz, count int, primary key(bucket, window_start))`, row security on with no policies, plus one `hit_rate_limit(bucket, window, max)` SQL function. The earlier stop rule was "no database changes" for the library/wording work. This is a new, separately approved scope, so it needs your explicit approval and does not break that rule if approved.

**11. What's needed vs overkill.**

Needed before public release:
- Per-client limits (hashed IP) on voice, AI and Maps
- A daily overall cap per service, as a cost backstop
- An Origin check on voice (it has no cross-site protection today)
- Lower the voice max to about 900 (matches what the app sends)
- Latitude/longitude range checks
- Spending/quota caps set at the providers: AI workspace, Google Cloud, ElevenLabs

Overkill for this pilot:
- Sliding-window algorithms; simple fixed one-minute and one-day windows are enough
- Scheduled cleanup jobs; clean up inside the counter function instead
- A separate HMAC secret per route
- IPv6 /64 grouping beyond a basic version
- Hard-blocking a missing Origin
- Real 429 status codes on server calls instead of the existing "busy" result
- Admin dashboards for limits

## Simpler design (for a later approved build plan)

```text
request -> bucket = hmac(CF-Connecting-IP or "unknown", /64 for IPv6)
        -> hit_rate_limit(bucket:route, 60s, N) and (global:route, 1 day, M)
        -> over limit: voice 429 + Retry-After; AI/Maps { error: "busy", retryAfter }
```
That is one migration (one table, one function), one shared helper file, a few lines per route, and tests for the limit values and IPv6 grouping. No new packages and no screen redesign.

## Needs confirmation outside code
- `CF-Connecting-IP` present on the live site (one test request)
- What Origin/Referer the Android phone actually sends (real-phone test)
- Provider-side spending caps
