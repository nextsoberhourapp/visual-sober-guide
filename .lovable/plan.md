# Approved privacy work: Phase 1.1, 1.2, 1.3, 1.5 only

**Not touched:**
- Billing: `iap-android.ts`, `play-billing.*`, `iap.ts`, `plus.tsx`
- Prices, trial, Restore Purchases
- Privacy Policy
- Android, Codemagic, Play Console

Nothing is published. All saved data on the phone stays as it is. The Phase 2 and Phase 3 fact-finding results from Oct 16 are already reported, and the open items are listed at the end.

## 1.1 Send less to the AI

The AI is called from 9 places:
- `pick.tsx`
- `blueprint.tsx`
- `game-plan.tsx`
- `MomentResult.tsx`
- `SpiritualFlow.tsx`
- `animals.tsx`
- `confidence.tsx` (two calls)
- `guide.tsx`

A new shared file, `src/lib/ai-payload.ts`, builds every request so the same rules apply everywhere:

- **Triggers:** Only triggers that exactly match the app's built-in trigger choices (for example "End of day", "Crowd") are sent, as fixed setting tags. Anything the person typed themselves is never sent. Saved triggers are not changed.
- **Intimacy:** The intimacy text is never sent. The server's `intimacy` input is removed. Only the fixed goal choice (the tapped option, not free text) goes out.
- **`cause`, liked and rejected lists:**
  - `cause` (typed text) is not sent.
  - Liked and rejected lists are not sent. Repeat ideas are filtered on the phone after the reply arrives.
  - Mood is dropped from the animals and adventures requests.
- **Faith:**
  - Only `spiritual` (on/off) is sent, except on the Faith & quiet screen when the person asks for a reading.
  - There, the tradition name is still sent, because the server uses it to choose which sacred text to quote. Without it, the AI could quote the wrong tradition's text, which would be disrespectful.
  - Reading style stays: it's a fixed choice of 4 options, not personal text.
  - Other screens stop sending tradition.
- **Guide:** sends the current question plus one prior turn (the last 3 messages). The server limit drops from 20 to 3.
- **Never sent (already true; tests will lock it in):** name, photo, contacts, phone numbers, stories, wins, saved spots, location.
- **Typed text:**
  - Before Guide text or other typed text is sent, emails, phone-number patterns and the names of saved contacts are replaced with "[removed]".
  - This lowers the risk but does not guarantee removal. A code comment will say so.

## 1.2 One-time AI choice

- **New `src/components/AiChoiceSheet.tsx`:** the same drawer style as the medical disclaimer.
  - Short text: "Ideas can come from AI. Your choices (time, energy, budget, setting) are sent to our AI provider. Your name, contacts, stories and location are not."
  - Buttons: **Use AI ideas** / **Use built-in ideas**.
- **New `src/lib/ai-consent.ts`:**
  - It stores the choice as `nsh.ai-consent` (`yes` / `no`) in the browser.
  - `useAiConsent()` shows the sheet before the first AI request, and the request waits for the answer.
- **You screen (`profile.tsx`):** one row, "AI ideas: On/Off", to change the choice later. This is the only change to that screen; Plus display logic isn't touched.
- **If declined, no AI request is made.** Each place uses built-in content instead:
  - pick, moment, blueprint, game-plan: `secular-fallbacks.ts` / `deck.ts`
  - Faith: `faith-fallbacks.ts` / `scriptures.ts`
  - Animals: the existing fallback if there is one; otherwise a new built-in animal card list
  - Confidence: the existing fallback if there is one; otherwise new built-in cards
  - Guide: a fixed reply with buttons to Profile, Support and Companion, plus "Turn on AI ideas in You."
- During the work, each screen is checked. Any screen without a fallback today gets one, and each one is reported. No screen is left blank.

## 1.3 Voice audio not stored

- In `routes/api/voice.ts`, the reply header changes to `Cache-Control: no-store` with `Pragma: no-cache`.
- The in-memory clip list in `lib/voice.ts` stays. It disappears when the app closes.

## 1.5 Tests (in `src/__tests__/`)

- **`ai-payload.test.ts`:**
  - Built requests never contain name, photo, contacts, phone numbers, stories, wins, coordinates, intimacy text, `cause` or typed triggers.
  - Built-in triggers pass through as tags.
  - Faith tradition is sent only for the Faith reading request.
  - Guide sends at most 3 messages.
  - Email and phone patterns are replaced.
- **`ai-consent.test.ts`:** With the choice set to `no`, the guarded call never runs the AI function and returns the built-in result. With `yes`, it runs.
- **`voice.test.ts`** (extended): The voice reply is `no-store`.
- **`wipe.test.ts`:** Delete Everything removes `nsh.ai-consent` along with the rest.
- Only these test files will be run.

## Files to be changed
- **New:**
  - `src/lib/ai-payload.ts`
  - `src/lib/ai-consent.ts`
  - `src/components/AiChoiceSheet.tsx`
  - the three new tests
- **Edited:**
  - `lib/adventures.functions.ts`, `lib/animals.functions.ts`, `lib/confidence.functions.ts`, `lib/guide.functions.ts`: smaller inputs
  - `routes/pick.tsx`, `blueprint.tsx`, `game-plan.tsx`, `animals.tsx`, `confidence.tsx`, `guide.tsx`, `profile.tsx`; `components/MomentResult.tsx`, `SpiritualFlow.tsx`: consent check and built-in fallbacks
  - `routes/api/voice.ts`
  - `src/__tests__/voice.test.ts`

No Android build is needed. This is website code only, and it won't be published until you say so.

## Risks
- Ideas become slightly less personal: typed triggers, liked history and mood are no longer used.
- People who decline AI see fewer kinds of ideas.
- People already using the app see the choice sheet once.

## Still open (no action in this work)
- Retention and training terms for the Lovable AI Gateway, Gemini, ElevenLabs and Google Maps are unverified.
- Hosting and error-log retention are unknown.
- The timer records have no expiry (86 rows).
- Android backup and permissions need inspection of the released AAB file.
- The Privacy Policy changes are on hold. Later list:
  - canonical URL
  - contact `hello@nextsoberhourapp.com`
  - the age wording conflict (13 vs. 18+)
  - hosting analytics (tinybird)
  - the gateway's stored previews
  - the new AI choice
- Data Safety and the Health apps declaration need review.
- Legal review is needed for health/recovery data.
