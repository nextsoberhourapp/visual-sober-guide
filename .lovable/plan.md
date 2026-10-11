# Security review — current published state (refreshed Oct 11, 2026, 15:21 UTC)

Read-only audit. No code, packages, builds or publishes changed.

Refreshed today: basic security scan (backend + database) re-run — no issues found. Dependency scan re-run — same advisories as before, nothing new. The deep code scan can only be started from the Security tab; its last results (Oct 3) found nothing but are stale.

## Verdict: nothing blocks starting the pilot today
Sharing https://www.nextsoberhourapp.com with pilot participants is safe to start today. There are no user accounts, no personal data stored on the server, and no secrets in the browser code. The items below are hardening, not stop-ship.

## Blocker
None confirmed.

## Fix soon (first week of pilot)
1. Framework package advisories (confirmed by dependency scan). The pinned TanStack versions (react-router 1.170.18, react-start 1.168.32, router-plugin 1.168.23) pull in an old `seroval` with a critical advisory in how server-call data is decoded, plus memory/CPU exhaustion issues (seroval, js-yaml). Realistic impact: a crafted request could crash or slow a server call; no known data exposure here since the server holds no user data. Fix = the security update you deferred. Your call, since you asked to keep these versions.
2. No rate limits on public server calls (confirmed in code). AI calls (guide, adventures, animals, confidence), voice (`/api/voice`, ElevenLabs) and nearby places (Google Maps) can be called by anyone, repeatedly. Risk is cost/quota abuse, not data leaks.
3. Owner password and tester codes can be guessed without lockout (confirmed). `ownerSignIn` and `redeemTesterCode` have no attempt limit. The password check itself is safe (constant-time) and the owner session cookie is httpOnly/secure. Use a long owner password; tester codes unlock nothing extra today.
4. Capacitor Android advisory (confirmed: @capacitor/android 8.5.0, fixed 8.5.1). Concerns remote content loading at the app origin. Needs a new AAB to fix, so it waits for the next Android build.

## Can wait
5. `verifyPlaySubscription` is callable without sign-in (low confidence as a risk). Someone holding a real purchase token could ask the server its status; it returns only active/expiry/plan, and acknowledges only valid tokens. No Plus is granted to anyone without a valid Google token.
6. Plus status is cached on the device (`nsh.plus.android`). Editable by a user, but nothing is gated behind Plus, so no effect today. Matters only if you lock features later.
7. Google Maps browser key in the site code is expected (browser keys are public by design). Confirm it is restricted to your domains in Google Cloud.
8. The two inaccurate privacy-policy lines remain uncorrected (your earlier choice).
9. Deep code scan results are from Oct 3 and stale; the database scan found no issues then. Run a fresh scan from the Security tab for an up-to-date record.
10. `undici`/`source-map-js` advisories via the AI SDK and Tailwind: low real-world impact on this site.

## Confirmed fine
- Database: all three tables have row-level security on and are reachable only by the server (no public read/write).
- Secrets (Google Play service account, ElevenLabs, admin password, session secret, AI key) are read only on the server; none appear in site code.
- Billing: Plus unlocks only after Google's server-side check confirms an active subscription for the correct product and plans.
- Owner-only screens (tester list, message stats) check the owner session on the server.
- No unsafe HTML injection beyond the standard chart styling helper (no user input).
- Voice route caps text length and never logs spoken text.

No changes proposed in this plan; approving it changes nothing.
