# Release gate: is the visitor address reaching the app? (Preview check, no publish)

## Why
The per-visitor limits (owner sign-in, AI, Voice, Maps) tell visitors apart only by the trusted `CF-Connecting-IP` header, which the app turns into a scrambled ID and never stores. If that header is missing, everyone falls into one shared "unknown" counter, and a stranger could fill it.

## Approach
Add a temporary, owner-only check that answers yes or no to "did the header arrive, and was it a valid address?" It never shows, stores or logs the address itself.

1. Add a temporary owner-only server function, `ipHeaderStatus`, that runs only with a valid owner session cookie. It returns only `{ present: boolean, valid: boolean, family: "v4" | "v6" | null }`, using the existing `normalizeIp`.
2. Add a small "Visitor address check" line on the existing owner page (`/admin`) that shows Yes/No.
3. Test, with you doing the custom-domain and phone parts:
   - Preview: I check it myself in the browser while signed in as owner.
   - Live/custom domain: this check only appears there after a publish. I'll ask before publishing; nothing goes live without your OK.
   - Android: open the owner page in the installed app (it loads the live site) and read the Yes/No.
4. If any path shows "No": stop and report before release, with no other changes.
5. After all three paths pass, remove the temporary check (or keep it owner-only if you want; your call).

## Technical details
- Files: `src/lib/beta.functions.ts` (owner-checked server function, reusing the existing session check), `src/routes/admin.tsx` (one status line), and one test proving it returns only booleans and never the address.
- No change to the limiter, database, packages, native files, analytics, AI, Maps or Voice.
- Run the full suite and type check. Don't publish without separate approval.
