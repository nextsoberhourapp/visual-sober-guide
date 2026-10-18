# Final fact check before Privacy Policy drafting (read-only)

Nothing was edited, published, deployed or built. Approving this changes nothing.

## 1. Guide redaction — VERIFIED
The earlier report was right. The audit line "names not removed" was wrong.
- Saved contact names ARE redacted, in the copy sent to the AI only.
- Code: `redactText()` in `src/lib/ai-payload.ts` (line 209), called by `buildGuideRequest()` (line 276). `src/routes/guide.tsx` line 67 passes the names saved in You > trusted contacts.
- Matching: exact whole-word match, any capitalization, accents supported. Both the full saved name and each part of 3+ letters ("Coach Mike" → "Coach Mike", "Coach", "Mike"). Longest first. No fuzzy matching, nicknames or misspellings.
- Arbitrary names a person types (not saved as contacts) are NOT redacted.
- Only names already saved in the app are redacted, and only in the browser step. The server repeats email/phone redaction only (line 307); it never sees the contact list.
- Emails (x@y.z shape) and phone numbers (7+ digits) are redacted on both sides.

## 2. Timer records (`message_events`) — VERIFIED
Schema from `supabase/migrations/20260823145323_…sql`; written by `src/lib/analytics.functions.ts`, triggered from `src/routes/hour.tsx` and `src/routes/win.tsx`.

| Field | Created by | Entered by | Recovery-related? |
|---|---|---|---|
| id | database, random | app | No |
| session_id (unique) | timer screen, `crypto.randomUUID()` on open | app | No |
| message (max 200 chars) | the encouraging line shown, from the built-in list in `src/lib/timer-messages.ts` | app | Yes by context (sobriety encouragement) |
| activity (max 120 chars) | activity name in the timer link (built-in card or AI idea title) | app, chosen by the person's tap | Yes by context (what they did instead of drinking) |
| minutes | timer length chosen | person's choice of a preset | Indirectly |
| shown_at | database clock | app | No |
| completed / completed_at | timer finished | app | Indirectly |
| next_action | one of 4 fixed buttons (keep going, something different, done, left early) | person's tap | Indirectly |

- Session ID is new for every timer. It is not saved on the phone and not reused.
- Records cannot be linked to each other or to a person by anything in the table: no device ID, account, IP or name column. (Hosting request logs are separate and NOT VERIFIED.)
- Retention: none. Rows are kept indefinitely. No deletion code exists; Delete Everything does not touch them. Owner stats screen reads only the last 30 days, but older rows stay.
- Real rows were not inspected.

## 3. ElevenLabs request — VERIFIED
- Endpoint: `POST https://api.elevenlabs.io/v1/text-to-speech/{voiceId}/stream?output_format=mp3_44100_128` (`src/routes/api/voice.ts` line 32), model `eleven_turbo_v2_5`.
- `enable_logging` is NOT sent, so ElevenLabs' default (logging on) applies.
- No other privacy or retention option is configured. Only voice settings are sent. The no-store headers apply only to our response to the phone.

## 4. Google Fonts — VERIFIED
- Fonts are loaded at runtime from Google, not bundled. `src/routes/__root.tsx` lines 106–114: preconnect to `fonts.googleapis.com` and `fonts.gstatic.com`, stylesheet for Sora and Manrope from `fonts.googleapis.com`.
- Every app load (web and the Android app, which opens the live site) sends a request with the device IP to Google.
