# Revised final implementation plan — S1/S2/S3 rate limits (Preview only)

Approving this lets the build start in Preview. Nothing is published. If anything turns out to need more than this, the work stops and I report back.

**Two findings change the earlier plan (both inside S1/S2/S3):**
- **Voice chunking (item 7):** `chunkForSpeech` does **not** keep pieces at 900 characters today. One sentence with no `. ! ?` (a long AI line, a story with no full stop, a long unbroken string) becomes a single piece of any length, so the new 900 cap would break Listen for it. Fix: a hard split inside `src/lib/voice.ts` (only that function changes).
- **Maps details (item 8):** saved spots can hold up to **40** (`MAX_SPOTS = 40` in `src/lib/spots.ts`). Every saved card fetches details each time Nearby opens (no reuse, 3 at a time). Opening Nearby twice in a minute is 80 calls, so the proposed 30-per-minute limit would fail in normal use. Fix: raise the details limits (see the table).

## 1. Files

New:
- `src/lib/rate-limit-core.ts`: pure functions (`normalizeIp`, `clientIpFromHeaders`, `isAllowedOrigin`, `bucketsFor`, `utcDay`, `LIMITS`)
- `src/lib/rate-limit.server.ts`: `checkRateLimit(kind)`: HMAC plus the database counter calls, fail-closed
- `src/__tests__/rate-limit.test.ts`
- One migration

Edited:
- `src/routes/api/voice.ts`
- `src/lib/guide.functions.ts`
- `src/lib/adventures.functions.ts`
- `src/lib/animals.functions.ts`
- `src/lib/confidence.functions.ts`
- `src/lib/nearby.functions.ts`
- `src/lib/voice.ts`: `chunkForSpeech` hard split only
- `src/__tests__/voice.test.ts`: adds the chunking tests
- `AGENTS.md`: one rule

Not touched:
- Screens
- `ai-payload.ts`, `ai-consent.ts`
- Billing, beta, analytics
- Native files, packages
- Generated database client files

## 2. Migration

```sql
CREATE TABLE public.rate_limits (
  bucket       text        NOT NULL,
  window_start timestamptz NOT NULL,
  hits         integer     NOT NULL DEFAULT 0,
  PRIMARY KEY (bucket, window_start)
);
CREATE INDEX rate_limits_window_idx ON public.rate_limits (window_start);
REVOKE ALL ON public.rate_limits FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.rate_limits TO service_role;
ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;
-- No policies for visitors.

CREATE OR REPLACE FUNCTION public.hit_rate_limit(_bucket text, _window_seconds int)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _start timestamptz;
  _hits int;
BEGIN
  IF _window_seconds IS NULL OR _window_seconds <= 0 THEN
    RAISE EXCEPTION 'invalid window';
  END IF;
  IF _bucket IS NULL OR length(_bucket) = 0 OR length(_bucket) > 80 THEN
    RAISE EXCEPTION 'invalid bucket';
  END IF;
  _start := to_timestamp(floor(extract(epoch FROM now()) / _window_seconds) * _window_seconds);
  INSERT INTO public.rate_limits AS r (bucket, window_start, hits)
  VALUES (_bucket, _start, 1)
  ON CONFLICT (bucket, window_start) DO UPDATE SET hits = r.hits + 1
  RETURNING hits INTO _hits;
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

- Expired rows are cleaned up inside the function: about 1 call in 50 deletes up to 500 rows older than 2 days. There is no scheduled job.
- Day windows are 86,400 seconds aligned to the epoch, which equals UTC midnight.

## 3–4. Buckets and limits (separate names, no shared rows)

| Kind | Per-minute bucket | Daily client bucket | All-users bucket | Minute | Client/day | All users/day |
|---|---|---|---|---|---|---|
| AI (Guide, adventures, animals, challenge, quick help) | `ai:m:<id>` | `ai:d:<id>` | `ai:g` | 10 | 150 | 3,000 |
| Voice | `voice:m:<id>` | `voice:d:<id>` | `voice:g` | 30 | 400 | 6,000 |
| Maps search | `ms:m:<id>` | `ms:d:<id>` | `ms:g` | 10 | 100 | 2,000 |
| Maps details | `md:m:<id>` | `md:d:<id>` | `md:g` | **90** | **800** | 8,000 |

- `<id>` is 32 hex characters.
- Each bucket is unique per window type, so the minute and day rows at 00:00 UTC are always different rows.
- Maps details is raised: 90 per minute covers two full openings of 40 saved spots in one minute, plus open place cards.
- For `unknown` callers (no trusted IP), the per-client limits are multiplied by 5, using bucket `<kind>:m:unknown` and so on. The all-users cap still applies.
- Order of checks: minute, then client/day, then all users/day. The first one over its limit blocks the call.

## 5. Fail closed
`checkRateLimit()` returns `{ ok: false, reason }` in any of these cases:
- `SESSION_SECRET` is missing (logs `RL_NO_SECRET`)
- The database client fails to load, or the call errors or times out after 2 seconds (logs `RL_DB_ERROR`)
- The function returns no number (logs `RL_DB_ERROR`)

Only that fixed code is logged: no bucket, no hash, no IP, no text. When it fails, the provider is **never** called, and each call answers as in item 10.

## 6. Client IP source
- Only `CF-Connecting-IP` is read. `X-Forwarded-For`, `X-Real-IP` and `True-Client-IP` are never read.
- A missing or invalid header means `unknown`, with the stricter limits above.
- **After the build, a temporary check I'll run in Preview:** run `curl` against a test server call that returns only whether the header was present and valid (true/false), never the value. Then delete it in the same turn. Paths to check:
  - Preview (`id-preview--a41c1ac2-…lovable.app`)
  - Production/custom domain: **only observable after a publish.** Release gate: verify it right after the first approved publish. If it's absent there, STOP and report before release.
  - Android: same production path. Its result is reported from the real-phone check.

## 7. Hashing (one shared UTC day)
- `day = utcDay(now)` gives `YYYY-MM-DD` in UTC.
- `dayKey = HMAC-SHA256(SESSION_SECRET, "nsh-rl-v1:" + day)`
- `id = hex(HMAC-SHA256(dayKey, normalizedIp)).slice(0, 32)`
- The same UTC day is used for the hash and the 86,400-second window, so a client's daily counter and hash change at the same moment (00:00 UTC). IDs can't be linked across days.
- IPv4 is used as given. IPv6 is written out in full (`::` expanded, IPv4 tail converted, zone removed, lowercased) and cut to the first 4 groups (/64).
- Raw IPs are never stored, returned or logged.

## 8. Voice Origin/Referer
- Allowed origins are exact strings or anchored patterns:
  - `https://www.nextsoberhourapp.com`
  - `https://nextsoberhourapp.com`
  - `https://visual-sober-guide.lovable.app` (still listed in `capacitor.config.ts` `allowNavigation`)
  - `https://id-preview--a41c1ac2-a7c2-4706-9492-78a628915cbb.lovable.app`
  - `https://project--a41c1ac2-a7c2-4706-9492-78a628915cbb.lovable.app`
  - `https://project--a41c1ac2-a7c2-4706-9492-78a628915cbb-dev.lovable.app`
  - `http://localhost:8080`: only when `import.meta.env.DEV` is true
- Matching is an exact `URL(origin).origin` string comparison; there are no wildcards.
- The origin is checked first. If it's absent, it comes from `Referer`. Present but not allowed (unparseable included) gets a 403 and logs `VOICE_ORIGIN_REJECTED` only.
- Both missing: the call goes on to rate limiting (Android compatibility).
- The Android origin is **not guessed**. The app loads `https://www.nextsoberhourapp.com`, so it is expected to match. The real-device check must confirm it before release, and any differing value is added exactly in a follow-up.

## 9. Voice cap and chunking
- Server cap: text over **900** characters after trimming (counted as `string.length`, UTF-16) gets a 400.
- `chunkForSpeech` fix: after sentence grouping, any piece over 900 is split at the last space at or before 900. With no space (one long unbroken string), it's split by code points (`Array.from`), so emoji and surrogate pairs are never cut in half. Each piece is kept at 900 or fewer UTF-16 units.
- Listen sources all go through `useVoice().speak()`, then `chunkForSpeech`: cards, stories, notes, Blueprint, AI text. A test covers each shape.

## 10. Latitude/longitude
`lat: z.number().finite().min(-90).max(90)`, `lng: z.number().finite().min(-180).max(180)`.

## 11. What happens when a limit is hit, or the limiter fails
No screen changes; each call reuses a response it already handles:
- **Voice:** a hit limit returns `429` + `Retry-After` (seconds to the window end) + `no-store`. A limiter failure returns `503` "Voice unavailable". ElevenLabs is not called.
- **AI:** a hit limit returns `error: "busy"`; a limiter failure returns `error: "unavailable"`. In both cases the AI isn't called, and the screens show their existing busy or fallback state.
- **Maps search:** returns `{ status: "error", places: [] }`. **Maps details:** returns `{ status: "unavailable", place: null }`. Google isn't called.
- The order is: validation, then rate limit, then provider. Every caller already uses `retry: false`.

## 12. Tests
`src/__tests__/rate-limit.test.ts`:
1. IPv4 is used as given; an invalid value becomes `unknown`.
2. IPv6 /64 grouping: same /64, same id; a different /64 gives a different id.
3. `::`, IPv4-in-IPv6 and zone forms normalize the same.
4. `X-Forwarded-For` / `X-Real-IP` alone give `unknown`.
5. The id is 32 hex characters, stable within one UTC day, and different on the next UTC day (23:59:59Z vs 00:00:00Z), and never contains the IP.
6. **Midnight collision:** at 2026-10-24T00:00:00Z, the minute, client-day and all-users buckets for each kind are 3 distinct strings, and no two kinds share any bucket.
7. `LIMITS` values match the table.
8. Origins: production is allowed; Preview/project hosts for a41c1ac2 are allowed; `https://id-preview--00000000-0000-0000-0000-000000000000.lovable.app` and `https://evil.lovable.app` are rejected; `https://evil.example` is rejected; an allowed Referer with no Origin passes; no headers at all passes; localhost is rejected when not in dev.
9. The production origin `https://www.nextsoberhourapp.com` (the expected Android origin) is allowed. The exact device value is a manual check.
10. **Fail closed:** the database call throws, then each AI function returns `unavailable`, voice returns 503, and Maps returns error/unavailable; the AI provider, ElevenLabs fetch and Google fetch are never called (all mocked).
11. **Missing `SESSION_SECRET`:** same fail-closed result; the only log line is `RL_NO_SECRET`.
12. Over the limit: AI returns `busy`, voice returns 429 + `Retry-After`, and Maps returns error/unavailable, with no provider call.
13. Voice accepts 900 characters and returns 400 for 901.
14. Latitude ±91 and longitude ±181 are rejected; ±90 / ±180 are accepted.
15. **No raw IP in logs:** `console.error`/`warn`/`log` are captured during the over-limit, failure and success paths; the test IP and its /64 never appear.

`src/__tests__/voice.test.ts` (added):
16. `chunkForSpeech` never emits more than 900 characters for: a 5,000-character sentence with no punctuation, a 3,000-character unbroken string, a 2,000-emoji string (no broken surrogate pairs), a mixed card/story/Blueprint/AI-shaped text. Joining the pieces keeps all the words.

Manual check, reported separately: anon and authenticated callers can't read or write `rate_limits` or run `hit_rate_limit`. Two `curl` calls to the database API with the publishable key must get a permission error. This runs after the migration; it's read-only and needs no code.

Then the full test suite runs. AI payload, consent, wipe, voice and Maps tests stay green without edits, apart from the new voice chunk test.

## 13. Settings you configure yourself
- **Lovable AI:** set a workspace spending limit; turn off auto top-up or cap it.
- **ElevenLabs:** set a character/usage limit on the API key, keep only the text-to-speech permission, and review the retention/training settings for your plan. Only ElevenLabs can confirm what it keeps.
- **Google Cloud:**
  - Server key: Places API (New) only, with daily quotas on Text Search, Place Details and Place Photos.
  - Browser key: referrer-restricted to `nextsoberhourapp.com/*`, `www.nextsoberhourapp.com/*` and the Lovable hosts above.
  - A billing budget with alerts.

## 14. Confirmations
- No recovery text is stored; rows hold a bucket name, a time and a count only.
- No Guide messages are stored or logged.
- No raw IP is stored or logged.
- No new packages (`node:crypto`, the existing database client, zod).
- AI payloads are unchanged.
- AI consent behavior is unchanged.
- No native Android files change.
- Nothing is published.

## Release gates still open after the build
- `CF-Connecting-IP` confirmed on the production domain (after an approved publish).
- The real-device Android Origin/Referer value.
- The anon/authenticated denial check.
- The provider settings above.
