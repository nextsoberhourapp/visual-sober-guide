# Privacy and Data-Flow Accuracy Audit (read-only)

Scope: current Preview source (latest commit 19e8dab, Oct 29 2026). The published production build and Play Console Data Safety form were NOT inspected; nothing below is claimed as verified for the live app. No live requests, no edits.

## Priority answer

"Everything you type stays on this phone. Nothing is shared unless you tap Call, Text or Share." (`src/routes/profile.tsx:431-434`)

- Sentence 1 is **inaccurate when AI is on**: Guide messages the user types are sent to the AI service (`src/routes/guide.tsx:70`, `src/lib/guide.functions.ts:24-62`).
- Sentence 2 is **inaccurate**: data also leaves the device on AI requests, Listen/Autoplay (ElevenLabs), Find nearby (Google Maps), purchase verification (Google Play) and the automatic timer record — none involve Call, Text or Share.
- It also contradicts the app's own privacy page, which correctly says "Most details stay on your device" (`src/routes/privacy.tsx:18,40-43`).

## Data-flow table

| Flow | Data | Local/External | Destination | Consent | Storage evidence | Source | Finding |
|---|---|---|---|---|---|---|---|
| Profile, likes/skips, ranking | Interests, energy, body, budget, minutes, faith toggle | Local | None | n/a | `nsh.*` local storage | `src/lib/profile.ts` | VERIFIED |
| AI ideas (pick, game plan, confidence, animals, blueprint, faith, moment) | Fixed-choice fields for that screen; faith tradition only for faith | External | AI gateway -> model provider | `withAiConsent` gate, "yes" only | Not persisted client-side (no query persistence) | `src/lib/ai-consent.ts:102`, `ai-payload.ts` | VERIFIED (client gate); server does not re-check consent |
| Guide chat | Up to 3 messages incl. user-typed text | External | AI gateway -> model provider | `withAiConsent` | Best-effort email/phone/contact redaction only | `guide.tsx:70`, `guide.functions.ts:24-30` | POTENTIAL CONCERN vs YOU wording |
| Late AI results after revoke/wipe | — | — | — | Epoch bump drops stale replies | — | `ai-consent.ts:42` | VERIFIED |
| Listen (tap) | Text on screen: titles, steps, AI replies, plan text (person shown as "your trusted person") | External | ElevenLabs | None (tap = action) | `no-store` on audio; text not logged | `voice-route.server.ts:40-80`, `blueprint.tsx:192` | VERIFIED; not disclosed in YOU text |
| Autoplay | Timer message, fixed screen text, Companion replies | External, **no tap** | ElevenLabs | None; `autoplay: true` by default | as above | `profile.ts:99`, `VoiceBar.tsx:11`, `hour.tsx:139`, `companion.tsx:85` | POTENTIAL CONCERN (default-on outbound send) |
| Companion | User text | Local reply logic; reply (not user text) may be spoken | ElevenLabs (reply only) | None | — | `companion.tsx:77-86` | VERIFIED user text stays local |
| Find nearby | Exact lat/lng + short query | External after tap | Google Maps Platform | Tap + OS location permission | Not stored in database | `nearby.functions.ts:6-8,194-199` | VERIFIED |
| External Maps link / Call / Text / Ride / Share | Destination, contact number | Handoff to other app | Maps app, dialer, SMS, ride app, share sheet | User tap | Contacts stored locally | contact/share routes | VERIFIED |
| Timer record (automatic) | Random session ID, message, activity title (may be AI-generated title), minutes, outcome | External, **no tap** | App database | None | Deleted after 30 days by daily job | `analytics.functions.ts:52-75`, `hour.tsx:82-90`, `win.tsx:85-90` | VERIFIED; contradicts sentence 2 |
| Rate limiting | Hashed visitor address (UTC-day HMAC), counters | External | App database | None | Short-lived counters; no raw IP stored | `rate-limit-core.ts`, `rate-limit.server.ts` | VERIFIED |
| Purchase verification (Android) | Play purchase token | External | Google Play Developer API | Purchase action | Not stored by app code reviewed | `play-billing.functions.ts:5-11` | VERIFIED |
| Hosting / platform analytics | IP, user agent, page views (platform level) | External | Hosting provider | None | Unknown | not in project code | UNKNOWN |
| Error reporting | Error message, stack, route path | External in editor preview only | Lovable telemetry | None | Unknown | `lovable-error-reporting.ts:26-60` | UNKNOWN for production |
| Delete Everything | All `nsh.*`, query cache, voice cache, consent revoked first | Local | — | — | Does not delete server timer records (expire at 30 days) | `src/lib/wipe.ts` | VERIFIED |

## A. High-priority inaccuracies
1. YOU screen sentence 1 is false for Guide when AI is on.
2. YOU screen sentence 2 is false: timer records and Autoplay voice are sent with no tap; AI, Listen, Maps and billing send on other taps.
3. Autoplay is on by default, so on-screen text goes to ElevenLabs without any tap or notice at that moment.

## B. Proposed replacement (not inserted)
Title: "Your details stay on this phone"
Body: "Your profile, contacts and saved plans stay here. Some features send what they need to work — AI ideas and Guide (only if you turn AI on), Listen, Find nearby and a short timer record. See How we handle your info."

## C. Other material disclosure corrections
- Privacy page: say Autoplay reads aloud automatically (sends text to ElevenLabs without a tap); say Delete Everything does not remove server timer records, which expire within 30 days; mention purchase tokens go to Google Play for verification.
- Play Data Safety (needs separate check in Play Console): likely declare user-generated content (Guide text, to AI), precise location (Maps, not stored), app activity (timer record), purchase history; processing by third parties; deletion method.

## D. Unverified
- Retention/training policies of the AI model provider, ElevenLabs, Google Maps, hosting provider.
- Whether the live production build matches any of this; current Play Data Safety answers.
- Whether best-effort redaction meets legal expectations; health-data classification of recovery context — needs legal review.

## E. Recommendation
**WORDING CORRECTION RECOMMENDED BEFORE RELEASE.** The data flows are consent-gated where AI is involved and nothing silently transmits typed text, but the YOU screen promise is materially inaccurate. Minimum next action: approve replacement wording for the YOU card (and the small privacy-page additions), then separately review the Play Data Safety form against the table above. Optional decision: whether Autoplay should default off.
