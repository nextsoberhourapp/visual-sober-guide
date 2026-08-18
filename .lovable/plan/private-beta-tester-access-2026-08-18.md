# Private Beta Tester Access

Add a separate, owner-controlled tester track. Nothing else in the app, design, or subscription flow changes.

## What testers see

A new page at `/beta` opened from your private invite link:

- Logo, heading NEXT SOBER HOUR BETA TEST
- "You have full tester access."
- One button: START TESTING (goes to the home screen)

If the code is unknown, turned off, or expired, the page says access isn't active and offers a normal way into the app — no paid features are unlocked.

Once accepted, the device is marked internally as BETA TESTER. Tester status is re-checked on app open, so removing a tester or flipping access OFF revokes them.

## What owners get

A private `/admin` page unlocked by one owner password (no accounts):

- Add a tester (name/label + generated invite link)
- Remove a tester
- Master ON/OFF switch for all tester access
- Optional expiration date per tester
- Copy invite link button

## Regular users

Untouched. The Plus page, prices, trial copy, and every existing screen stay exactly as they are. The tester flag only sets an internal "beta tester" marker — it does not remove, weaken, or alter any existing payment logic.

Note: today the app has no enforced paywall — Plus is informational and all features are already reachable. Per your answer, this plan adds the tester flag and admin control only; it does not add new locks. When you later gate paid features, the tester flag is already the one bypass to check.

## Technical notes

- Enable Lovable Cloud for the tester list (no personal health data stored — only a code, label, active flag, and optional expiry).
- Table `beta_testers`: `id, code (unique), label, active, expires_at, created_at`, plus a single-row `beta_settings` with a global `enabled` flag. RLS: no anon/authenticated access; all reads/writes go through server functions with explicit grants to `service_role`.
- Server functions in `src/lib/beta.functions.ts`:
  - `redeemTesterCode({ code })` — validates code against active + not expired + global enabled; returns `{ ok, label }`.
  - `verifyTesterCode({ code })` — lightweight re-check on app open.
  - Admin fns (`listTesters`, `addTester`, `removeTester`, `setTesterEnabled`, `setGlobalBeta`) all require an owner password compared timing-safely against a server-only `ADMIN_PASSWORD` secret; the owner session is an encrypted `useSession` cookie so the password never lives in client code.
- `src/lib/beta.ts` (client): stores `{ code, label }` in localStorage under `nsh.beta`, exposes `isBetaTester()`, revalidates on load, and clears itself when the server says access is gone. Included in the existing `wipeEverything()` wipe.
- New routes: `src/routes/beta.tsx` (invite landing, reads `?code=`) and `src/routes/admin.tsx` (password gate + tester management). Both reuse existing `Screen`, `TopBar`, `LinkButton`, and current styling — no new design language, no navigation or homepage changes.
- Secrets: `ADMIN_PASSWORD` (you choose it) and a generated `SESSION_SECRET`.

## Verification before completing

On a phone-sized browser: invite link unlocks and shows the beta screen; tester marker persists on reload; removing the tester or flipping the master switch OFF revokes on next open; expired code is rejected; no charge or subscription is created; Plus page and all existing screens render unchanged.
