# Approved privacy work: Phase 1.1, 1.2, 1.3, 1.5 only (revised)

**Not touched:**
- Billing: `iap-android.ts`, `play-billing.*`, `iap.ts`, `plus.tsx`
- Prices, trial, Restore Purchases
- Privacy Policy, Data Safety, Health apps declaration
- Android backup, Codemagic, APK/AAB

Nothing is published or deployed. All saved data on the phone stays as it is.

## 1.1 Send less to the AI

A new shared file, `src/lib/ai-payload.ts`, builds every AI request so the same rules apply everywhere.

**Triggers**
- Only triggers that exactly match the app's built-in trigger choices are sent, as fixed tags.
- Triggers the person typed themselves stay on the phone.
- Saved triggers are not changed.

**Intimacy**
- The intimacy text is never sent; the server input `intimacy` is removed.
- Only the fixed goal option the person tapped is sent.

**Other personal fields**
- `cause` (typed text) is not sent.
- Liked and rejected lists are not sent; repeats are filtered on the phone after the reply arrives.
- Mood is dropped from the adventures and animals requests.

**Faith**
- Every screen except one sends only `spiritual` (on/off).
- On the Faith & Quiet screen (`SpiritualFlow.tsx`), when the person asks for a faith-specific reading, the chosen tradition and reading style (one of 4 fixed choices) are also sent.
- Why the tradition is needed there: the server uses it to choose which sacred text to quote.

**Guide (exact message shape)**
- The request holds at most 3 message objects, in this order: `assistant / user / assistant / user` trimmed to the last 3, which gives either `user / assistant / user` or `assistant / user`.
- In plain terms: the previous question, the reply to it, and the current question.
- The opening welcome message (always the same text) counts as a turn.
- The server limit drops from 20 to 3.

**Never added by the app**
- NSH doesn't intentionally put the saved name, photo, contacts, stories, wins, saved spots or GPS location into any AI request.
- Tests will check this.

**Typed text**
- Guide messages (and any other typed text that is sent) are what the person wrote.
- Before sending, emails, phone-number patterns and saved contact names are replaced with "[removed]".
- This lowers the risk but does **not** guarantee every identifying detail is removed. A code comment will say so.

## 1.2 One-time AI choice

**New `src/components/AiChoiceSheet.tsx`** (same style as the medical disclaimer). The working text is a technical description only, not final consent wording:

- "AI ideas: Your setup choices (time, energy, body, budget, alone or with people, interests, built-in trigger tags) are sent to our AI provider to write ideas."
- "On Faith & Quiet, your chosen tradition and reading style are also sent when you ask for a faith reading."
- "In the App Guide, what you type is sent. We remove phone numbers, emails and your contacts' names first, but can't guarantee that every personal detail is caught."
- "The app doesn't add your saved name, contacts, stories or location to AI requests."
- Buttons: **Use AI ideas** and **Use built-in ideas**.

**How the choice works**
- New `src/lib/ai-consent.ts` saves it on the phone as `nsh.ai-consent` (`yes` / `no`).
- The sheet appears before the first AI request, and that request waits for the answer.
- The You screen (`profile.tsx`) gets one row, "AI ideas: On/Off", to change it later. Plus display logic isn't touched.
- If declined, no AI request is sent.

## Built-in ideas for each AI screen

| Screen | Existing fallback | Plan |
|---|---|---|
| Picked for you (`pick.tsx`) | `rankedFor(profile)` list from `deck.ts` | Show it when AI is off |
| Moment result (`MomentResult.tsx`) | `rankedFor(profile)` | Show it when AI is off |
| Blueprint (`blueprint.tsx`) | `rankedFor(profile)` (top 2) | Show it when AI is off |
| Game plan (`game-plan.tsx`) | `fallbackPlays` list | Show it when AI is off |
| Faith & Quiet (`SpiritualFlow.tsx`) | `faithFallbackCards` / `secularFallbackCards` | Show it when AI is off |
| Animals (`animals.tsx`) | `fallbackCards(prefs)` | Show it when AI is off. Adequacy to be confirmed by viewing it; if it's thin, it's marked BLOCKED, not expanded |
| Dating & confidence (`confidence.tsx`), both challenge and quick help | **None.** Only an error line is shown | **BLOCKED.** No new cards will be written. With AI off, this screen would show only that error line. It needs your approval before any built-in cards are created |
| App Guide (`guide.tsx`) | Existing offline reply: "I can't reach the guide right now. The Profile screen has your setup, and Support has your people." | Use that same reply when AI is off, plus "Turn on AI ideas in You." There's no new content beyond that note |

The work stops at the BLOCKED screen(s) and reports back. No substantial new content is written.

## 1.3 Voice audio not stored
- `routes/api/voice.ts`: the reply header becomes `Cache-Control: no-store` with `Pragma: no-cache`.
- The in-memory clip list in `lib/voice.ts` stays. It's not saved and disappears when the app closes.

## 1.5 Tests and checks

**New tests in `src/__tests__/`**
- **`ai-payload.test.ts`:**
  - No name, photo, contacts, phone numbers, stories, wins, coordinates, intimacy text, `cause` or typed triggers in any request.
  - Built-in trigger tags pass through.
  - Tradition and reading style appear only in the Faith reading request.
  - The Guide request has at most 3 messages in the role order above.
  - Emails and phone numbers are replaced.
- **`ai-consent.test.ts`:**
  - With the choice set to `no`, the AI function is never called and the built-in result is returned.
  - With `yes`, it is called.
- **`voice.test.ts`** (extended): the voice reply is `no-store`.
- **`wipe.test.ts`:** Delete Everything removes `nsh.ai-consent`.

**Checks after implementation**
- All unit tests (`bunx vitest run`)
- The TypeScript check (`bunx tsgo --noEmit`)
- ESLint on the changed files

**Not run:** deployment, Android build, billing tests, purchases, provider writes, production database changes.

## Files to change
- **New:**
  - `src/lib/ai-payload.ts`
  - `src/lib/ai-consent.ts`
  - `src/components/AiChoiceSheet.tsx`
  - the three new tests
- **Edited:**
  - `lib/adventures.functions.ts`, `lib/animals.functions.ts`, `lib/confidence.functions.ts`, `lib/guide.functions.ts`
  - `routes/pick.tsx`, `blueprint.tsx`, `game-plan.tsx`, `animals.tsx`, `confidence.tsx` (consent check only), `guide.tsx`, `profile.tsx` (one row)
  - `components/MomentResult.tsx`, `SpiritualFlow.tsx`
  - `routes/api/voice.ts`
  - `src/__tests__/voice.test.ts`

No Android build is needed.

## Risks
- Ideas become slightly less personal.
- With AI declined, Dating & confidence has no built-in ideas until you approve content for it.
- People already using the app see the choice sheet once.

## Report after implementation
1. Files changed
2. Behavior changed
3. Test, type check and lint results
4. Blocked screens
5. Open privacy and provider questions

Then stop.
