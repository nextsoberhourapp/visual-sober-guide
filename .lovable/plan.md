# Deep security scan — NSH Preview (Oct 23, 2026) — READ-ONLY

Nothing was edited, built or published. Sources: current code, a fresh basic backend/database scan (no issues), and read-only header checks against the live site and Preview. Approving this changes nothing; fixes need a separate approved plan.

## Verdict: PASS AFTER SPECIFIC FIXES
No user data is exposed and no secrets are in the site code. Before a broad public launch, two cost-abuse items (S1, S2) need fixing. Everything else can wait or is fine.

## Findings

| # | Where | Severity | Scenario (plain English) | Remote? | Smallest safe fix | Blocker? |
|---|---|---|---|---|---|---|
| S1 | `src/routes/api/voice.ts` POST | HIGH | Anyone can script calls with any text up to 2,500 characters and use up ElevenLabs credits. No sign-in, no limit, no origin check. The server-call protection does not cover this route, so another website can also trigger it from a visitor's browser. | Yes | Check the Origin/Referer header against your domains and the app's own origin. Add a per-IP limit (in memory per worker, or a small counter table). Lower the max length to what the app really speaks (about 600–800). | YES (cost) |
| S2 | AI server calls: `askGuide`, `generateAdventures`, `generateAnimalIdeas`, `generateConfidenceChallenge`, `confidenceQuickHelp` (`src/lib/*.functions.ts`) | HIGH | A script can call these repeatedly and spend AI credits. The cross-site check blocks other websites but not direct scripts. A failure shows "busy" or "credits" only after the money is gone. | Yes | A per-IP limit plus a daily spending cap per function (counter table). Set a spending limit on the AI workspace as a backstop. | YES (cost) |
| S3 | `findNearby`, `getPlaceDetails` (`src/lib/nearby.functions.ts`) | MEDIUM | Same scripted abuse of paid Google Places calls. Input is validated (2–120 character query; a fixed set of fields). Latitude/longitude are not range-checked (only a bad request upstream results). | Yes | The same limit as S2. Add range checks for latitude/longitude. Set a daily quota cap in Google Cloud. | No, but do it with S2 |
| S4 | `ownerSignIn` (`src/lib/beta.functions.ts`) | MEDIUM | The owner password can be guessed without limit. The check itself is safe and the session cookie is httpOnly, secure and SameSite=Lax, 8 hours. Strength depends only on the password. | Yes | A lockout after N failures per IP, plus a long random password. | No if the password is long and random; recommended |
| S5 | `redeemTesterCode` / `verifyTesterCode` | LOW | Codes can be guessed without limit, but there are about 36^10 possibilities and a code unlocks nothing extra today. Codes are made with `Math.random` (not cryptographically secure). | Yes | Use `crypto.randomUUID`-based codes; share the S4 limit. | No |
| S6 | `logMessageShown` (`src/lib/analytics.functions.ts`) | MEDIUM | Anyone can insert rows with any text (message ≤200, activity ≤120) into `message_events`. This pollutes your stats and could store abusive or personal text, kept 30 days. It also bypasses the "generic timer titles only" rule at the server. | Yes | Accept only the known message list / built-in IDs (allowlist), or drop free-text `activity`. Add the S2 limit. | No (data quality), recommended |
| S7 | Live headers (nextsoberhourapp.com and Preview) | MEDIUM | HSTS, nosniff and Referrer-Policy are present. There is **no Content-Security-Policy and no frame-ancestors/X-Frame-Options**, so the site can be framed (clickjacking on Support/Delete buttons) and has no second line of defense against script injection. Nothing in code sets them. | Yes | Add CSP (`frame-ancestors 'self'`, script/connect allowlists covering Maps, the AI gateway and Stripe) through server response headers. Test in Android's live-site view before publishing. | No, recommended |
| S8 | CORS | INFO | The OPTIONS preflight from a foreign origin returns no Access-Control-Allow-Origin, so other sites cannot read responses. Adequate. They can still *send* to `/api/voice` (see S1). | — | Covered by S1 | No |
| S9 | Guide free text (`sanitizeGuideInput`, `src/lib/ai-payload.ts`) | LOW | At most 3 messages of up to 2,000 characters each are sent. Email, phone and contact names are removed on a best-effort basis; other personal details (address, a stranger's name) pass through to the AI provider. App code never logs the text (errors log only the error name). | Requires the person to type it | A short note in the UI ("don't share personal details") — already a known gap | No |
| S10 | Server consent | LOW | The AI routes do not check consent; consent is enforced only on the phone (`withAiConsent`). A direct caller skips the consent screen, but that only affects their own request. Older request shapes are accepted, and the server rebuilds every request from allowed fields only (tested). | Yes, self only | None needed for privacy; S2 covers cost | No |
| S11 | Error logging (`src/start.ts`, `src/server.ts`, `error-capture.ts`) | LOW | Unexpected errors are logged with stack traces (up to 8 KB) on the server only; users see a generic error page. A validation error could echo input fragments into server logs (e.g. a rejected enum value). AI handlers catch their own errors and log names/statuses only. | Server logs only | Leave as is; optionally strip the input from validation messages | No |
| S12 | `src/lib/play-billing.server.ts` | LOW | Google error bodies are logged in full. They do not contain user text, but they may include order/token context. | Server logs only | Log the status code only | No |
| S13 | Dependencies (pinned TanStack → old `seroval`, `js-yaml`; `@capacitor/android` 8.5.0) | MEDIUM | Known advisories: a crafted server-call payload could crash or slow a request. No data exposure (the server holds no user data). The Capacitor fix needs a new Android app build. | Yes (DoS) | Version updates — you deferred these | No (your earlier call) |
| S14 | `verifyPlaySubscription` | LOW | Callable without sign-in; returns only active/expiry/plan for a real token. Token length is capped at 4,096. | Needs a real token | None needed | No |

## Client / storage
- Secrets: none in the site code. The only keys there are the database publishable key and the Google Maps browser key, both public by design. Confirm the Maps key is restricted to your domains/app in Google Cloud (needs provider confirmation). The ElevenLabs, AI, Play, admin and session secrets are read on the server only.
- localStorage (`nsh.*`): settings, consent, contacts, likes and the Plus cache. Editable by the person, but nothing is gated on it. No tokens are stored except an optional database session (none exists; there's no sign-in).
- HTML injection: only the fixed appearance startup script and the chart style helper, with no user input. No user text is rendered as HTML.
- Redirects/deep links: the code only sends people to fixed links (Uber, tel:988, Stripe, sms: with encoded text, /profile). There's no open redirect.

## Release privacy checks (re-confirmed from code and tests, 355 passing)
- Delete Everything withdraws consent first, then cancels and clears answers, clears saved voice audio, removes `nsh.*` and reloads.
- Withdrawing consent or a wipe drops late AI answers (epoch/abort guards).
- Built-in timer titles are covered by the banned-word test. Backup cards shown when the AI fails still say "craving", "urge" and "shots" (content, not security; open).
- No silent calls: location only on a tap; AI only after "yes".

## Answers
A) **No.** AI, voice and Maps have no rate limits today.
B) **Yes.** Anyone can call them without signing in and use up AI, ElevenLabs and Google credits. The cross-site check stops other *websites* from using AI and Maps, but not scripts. Voice isn't covered at all.
C) **No.** Only keys meant to be public are in the site code.
D) **Not from app code.** AI and voice handlers never log text. Only an unexpected crash's stack trace or a validation message could include fragments, in server logs only. The AI provider receives the text by design. How long ElevenLabs and the AI provider keep data, and whether they train on it, needs provider confirmation; nothing in the code controls it.
E) **Yes, slightly.** Voice takes up to 2,500 characters; Guide up to 3 × 2,000 characters; the timer log takes free text the UI never varies. AI preference fields are trimmed to allowlists.
F) **CORS is fine. Headers are partial:** CSP and frame protection are missing (S7).
G) **Okay for a pilot, not ideal for public release:** there's no lockout (S4) and codes aren't cryptographically random (S5). Owner-only actions do check the session on the server.
H) **Before publish:** S1, S2 (with S3 bundled). **Soon after:** S4, S6, S7, S13. **Can wait:** S5, S9–S12, S14.

## Not checked here
- The full deep code scan can only be started from the Security tab; its last results are stale (Oct 20).
- Provider-side retention and training for ElevenLabs, the AI provider and Google: needs confirmation from each provider.
- Restrictions on the Google Maps key in Google Cloud.
