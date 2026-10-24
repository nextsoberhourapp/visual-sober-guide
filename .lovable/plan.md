# S4 fix: owner sign-in lockout risk — Preview only, do not publish

## Problem
Today's owner sign-in limit (`admin`) has three counters, and every attempt (right or wrong) adds to all three:
- per visitor: 5 a minute
- per visitor: 20 a day
- **everyone combined: 100 a day**

The combined counter is the risk. Anyone (or a small botnet using several addresses) can send 100 junk attempts and lock the owner out until midnight UTC. A correct password doesn't get past an active limit, which is by design. The combined counter adds little protection, because a long random password can't be guessed in 100 tries a day or in 100,000.

## Change
1. Remove the combined counter for owner sign-in only. Keep both per-visitor counters exactly as they are (5 a minute, 20 a day, counting every attempt, with correct passwords still blocked while a limit is active).
2. Keep everything else the same: fail closed if the limiter or `SESSION_SECRET` fails, same neutral "fail" for every outcome, constant-time comparison, the 8-hour secure, httpOnly cookie, no password or raw IP stored or logged.
3. The other limits (AI, Voice, Maps search and Maps details) keep their combined counters. Those protect spending, not access.

## Known limit that stays (it's a safety choice)
If a request arrives without the trusted client-IP header, it falls into one shared "unknown" visitor counter (25 a minute, 100 a day). An attacker can only fill that counter while the header is missing, which the earlier release gate (check the header on Preview, live and Android) is meant to rule out. If that check fails, stop and report before making any further change.

## Manual step (owner, no chat pasting)
Make sure `ADMIN_PASSWORD` in Project Settings → Secrets is a long random value: at least 20 characters from a password manager. That length is what makes dropping the combined counter safe.

## Technical details
- `src/lib/rate-limit-core.ts`: `bucketsFor()` skips the `${kind}:g` bucket when `kind === "admin"`. The `global` field becomes optional or is ignored for admin, and the comment explains why.
- No database change, no new table, no packages, no change to the counter function.
- Tests in the existing rate-limit and owner-sign-in test files:
  - admin bucket list holds exactly `admin:m:<id>` and `admin:d:<id>`, with no `admin:g`
  - 150 failed attempts from other visitors do not block a fresh visitor using the correct password
  - all existing S4 tests still pass (correct works; wrong fails generically; repeats get limited; correct password doesn't bypass a limit; limiter failure and missing secret fail closed; no password or raw IP in storage or logs)
  - other kinds still include their `:g` bucket
- Run the full suite and typecheck. Report the files changed, final limits and test count. Do not publish.
