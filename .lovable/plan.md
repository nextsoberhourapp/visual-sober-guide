# S4 owner sign-in: already implemented in Preview, verify only

The approved change is already in Preview, built exactly to the plan:
- 5 attempts per minute per visitor (`admin:m:<id>`)
- 20 attempts per UTC day per visitor (`admin:d:<id>`)
- no global admin bucket (`admin:g` is never created)

Files changed: `src/lib/rate-limit-core.ts`, `src/__tests__/rate-limit.test.ts`, `src/__tests__/owner-signin.test.ts`.
Last run: 392/392 tests passing, type check clean. No database, package, native or analytics changes. Nothing published.

## On approval (verification only, no code edits)
1. Re-run the S4 tests (`owner-signin.test.ts` and `rate-limit.test.ts`), then the full suite and the type check.
2. Confirm the AI, Voice, Maps search and Maps details global buckets are still 3000, 6000, 2000 and 8000 per day.
3. Report items 1–8 as requested.

## Release gate (still open)
If the trusted client-IP header is missing on Preview, the live custom domain or the Android path, stop and report before release. Do not publish.
