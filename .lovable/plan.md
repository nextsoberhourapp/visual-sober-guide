# Final implementation plan — S1/S2/S3 rate limits (Preview only)

Approving this plan lets the build start in Preview. Nothing gets published. If anything turns out to need more than this, the work stops and I report back.

## 1. Files to be changed

New files:
- `src/lib/rate-limit.server.ts`: the shared helper: IP lookup, IPv6 /64 grouping, HMAC, the counter call, the limit table
- `src/lib/rate-limit-core.ts`: pure functions (`clientKeyFromHeaders`, `normalizeIp`, `isAllowedOrigin`, `LIMITS`), so they can be tested with no database
- `src/__tests__/rate-limit.test.ts`
- One migration, written by the migration tool

Edited (only a few lines in each):
- `src/routes/api/voice.ts`: origin check, limit check, 900-character cap
- `src/lib/guide.functions.ts`: `askGuide`
- `src/lib/adventures.functions.ts`: `generateAdventures`
- `src/lib/animals.functions.ts`: `generateAnimalIdeas`
- `src/lib/confidence.functions.ts`: `generateConfidenceChallenge`, `confidenceQuickHelp`
- `src/lib/nearby.functions.ts`: `findNearby`, `getPlaceDetails`, latitude/longitude ranges
- `AGENTS.md`: one rule line

Not touched:
- Screens and components
- `src/lib/ai-payload.ts`, `ai-consent.ts`, `voice.ts` (on the phone)
- Billing, beta, analytics
- Native files, packages
- Generated database client files

## 2. Database migration

```sql
CREATE TABLE public.rate_limits (
  bucket       text        NOT NULL,   -- e.g. "ai:<hmac>" or "ai:global"
  window_start timestamptz NOT NULL,
  hits         integer     NOT NULL DEFAULT 0,
  PRIMARY KEY (bucket, window_start)
);
CREATE INDEX rate_limits_window_idx ON public.rate_limits (window_start);
GRANT ALL ON public.rate_limits TO service_role;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
-- No policies: anon/authenticated have no grants and no access.

CREATE OR REPLACE FUNCTION public.hit_rate_limit(_bucket text, _window_seconds int)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _start timestamptz := to_timestamp(floor(extract(epoch FROM now()) / _window_seconds) * _window_seconds);
  _hits int;
BEGIN
  INSERT INTO public.rate_limits AS r (bucket, window_start, hits)
  VALUES (_bucket, _start, 1)
  ON CONFLICT (bucket, window_start) DO UPDATE SET hits = r.hits + 1
  RETURNING hits INTO _hits;

  -- Bounded cleanup: about 1 in 50 calls removes up to 500 rows older than 2 days.
  IF random() < 0.02 THEN
    DELETE FROM public.rate_limits
    WHERE ctid IN (SELECT ctid FROM public.rate_limits
                   WHERE window_start < now() - interval '2 days' LIMIT 500);
  END IF;
  RETURN _hits;
END $$;
REVOKE ALL ON FUNCTION public.hit_rate_limit(text, int) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hit_rate_limit(text, int) TO service_role;
```

Each row holds only a bucket name (a route name plus a hash), a time window and a count. Only the server can reach it, through the admin client loaded inside the handler. There is no scheduled job.

## 3–4. Buckets and limits

| Bucket | Covers | Per client, per minute | Per client, per day | All users, per day |
|---|---|---|---|---|
| `ai` | Guide, adventures, animals, confidence challenge, quick help | 10 | 150 | 3,000 |
| `voice` | `/api/voice` | 30 | 400 | 6,000 |
| `maps-search` | `findNearby` | 10 | 100 | 2,000 |
| `maps-details` | `getPlaceDetails` | 30 | 300 | 5,000 |

- Each call checks three counters: client per minute, client per day, and all users per day. The minute check runs first, so a blocked call stops right there.
- The voice limits are higher because one spoken answer is split into several pieces.
- Saved spots fetch details for each card, so details also get a higher limit.
- All numbers live in one `LIMITS` constant and are easy to change.
- If the database is unreachable, the call is **allowed** and an error is logged with no identifiers. A database outage must not take support features down.

## 5. Client IP

- The client is identified by the `CF-Connecting-IP` header only. `X-Forwarded-For` and `X-Real-IP` are never read.
- If the header is missing or isn't a valid IP, the client is grouped as `unknown`. That bucket gets the normal per-client limits times 5. It is shared by everyone without the header, and the daily cap for all users still applies.
- After the build, one test request in Preview confirms the header is there. If it is missing in Preview, I'll report that; it doesn't block the work.

## 6. IPv6 /64 grouping and hashing

- IPv4 addresses are used exactly as received.
- IPv6 addresses are written out in full (`::` expanded, an IPv4 tail converted, zone removed, lowercased) and cut to the first 4 groups. Example: `2001:db8:a:b:1:2:3:4` becomes `2001:0db8:000a:000b::/64`.
- The stored key is `hex(HMAC-SHA256(key, normalizedIp))`, shortened to 32 characters, using `node:crypto`.
- The HMAC key is derived from the existing `SESSION_SECRET`: `HMAC(SESSION_SECRET, "nsh-rate-limit-v1")`. No new secret is needed. Changing `SESSION_SECRET` only resets the counters.
- If `SESSION_SECRET` is missing, the call is allowed, with no limit and no logging of the address.
- The raw IP address is never stored or logged.

## 7. Voice Origin/Referer

These origins are allowed:
- `https://www.nextsoberhourapp.com`
- `https://nextsoberhourapp.com`
- `https://visual-sober-guide.lovable.app`
- Any `https://*.lovable.app` preview origin for this project (`id-preview--a41c1ac2-…`, `project--a41c1ac2-…`)
- `http://localhost:8080` (dev)

Rules:
- `Origin` is checked first. If it's absent, the origin is taken from `Referer`.
- Present and not allowed: rejected with 403. Nothing is logged except the code "voice origin rejected".
- Both headers missing (some Android WebViews leave them out): allowed, but rate-limited normally. A missing header is never blocked.

## 8. Voice text cap
900 characters after trimming, down from 2,500. That matches the phone's `chunkForSpeech` maximum (900), so normal app use is unchanged. Anything longer gets a 400.

## 9. Latitude and longitude
`lat: z.number().finite().min(-90).max(90)` and `lng: z.number().finite().min(-180).max(180)` in `NearbyInput`. Out-of-range values are rejected by validation, just as bad input is today. The app always sends real phone coordinates, so it is unaffected.

## 10. What happens when a limit is hit

Nothing changes on any screen; each call reuses a response it already handles:
- **Voice:** `429` with `Retry-After: <seconds to window end>` and `Cache-Control: no-store`. The phone already treats any non-OK reply as "voice unavailable" and never retries on its own.
- **AI** (all five calls): returns the existing `error: "busy"` result before any AI request is made. The screens already show their busy or fallback state, and every caller already uses `retry: false`.
- **Maps search:** returns the existing `{ status: "error", places: [] }`. The screen already shows its error state, with no new status and no retry.
- **Maps details:** returns the existing `{ status: "unavailable", place: null }`.
- The limit check runs after input validation and before any provider call, so a blocked call costs nothing.

## 11. Tests added (`src/__tests__/rate-limit.test.ts`)
1. IPv4 is used as given; an invalid string becomes `unknown`.
2. IPv6 grouping: `2001:db8:a:b:1:2:3:4` and `2001:db8:a:b:ffff::1` share a key; `2001:db8:a:c::1` does not.
3. `::` shorthand, IPv4-in-IPv6 and zone forms give the same /64 as the full form.
4. `X-Forwarded-For` alone is ignored (key = `unknown`).
5. The HMAC key is 32 hex characters, the same for the same IP, and never contains the raw IP.
6. Origin rules: a production origin is allowed; `https://evil.example` is rejected; an allowed Referer passes when Origin is absent; no headers at all is allowed.
7. The `LIMITS` values match this plan (ai 10/150/3000, voice 30/400/6000, maps-search 10/100/2000, maps-details 30/300/5000).
8. The voice route returns 400 for 901 characters and accepts 900; it returns 429 with `Retry-After` when the limiter says over (limiter mocked).
9. Each AI call returns `error: "busy"`, and the AI provider is never called, when over the limit (limiter mocked).
10. `findNearby` gives `status:"error"` and `getPlaceDetails` gives `status:"unavailable"` when over the limit, with no Google fetch (fetch mocked).
11. `findNearby` rejects latitude 91 / -91 and longitude 181 / -181, and accepts the edge values.
12. The limiter allows the call when the database call throws.

Then the full test suite runs. AI payload, consent, wipe, voice and Maps tests must stay green with no changes.

## 12. Settings you set up yourself at each provider
- **AI (Lovable AI):** in the workspace, Settings → Cloud & AI balance: set a monthly spending limit and turn off auto top-up (or keep it, with a cap you're comfortable with).
- **ElevenLabs:** in your ElevenLabs account, set a usage/character limit on the API key used here, keep only the text-to-speech permission on that key, and check data retention/"training" options in your plan settings. Whether they keep or train on audio can only be confirmed by ElevenLabs.
- **Google Maps/Places (Google Cloud Console):**
  - Server key: restrict it to Places API (New) only, then set per-day quotas on Text Search, Place Details and Place Photos.
  - Browser key: restrict it by HTTP referrer to `nextsoberhourapp.com/*`, `www.nextsoberhourapp.com/*` and `*.lovable.app/*`.
  - Set a billing budget with email alerts.

## 13. Confirmations
- No recovery text is stored: rows hold only a route name, a hash, a time and a count.
- No Guide messages are stored or logged.
- No raw IP address is stored or logged (HMAC only, never logged).
- No new packages (uses `node:crypto` and the existing database client).
- AI payloads are unchanged (`ai-payload.ts` is not touched; the limit check runs before the request is built).
- AI consent behavior is unchanged (`ai-consent.ts` and the screens are not touched).
- No native Android files change.
- Nothing is published.

## Technical notes
- A blocked call costs at most 3 small database round trips, and the minute check stops first. Allowed calls cost the same 3, which is a few milliseconds.
- The calls are not atomic across the three windows: an over-limit call still increments the windows checked before it. That's acceptable for cost control.
- AGENTS.md gets one rule: paid provider calls must pass `checkRateLimit()` before the provider call; the limiter allows calls when the database is down.
