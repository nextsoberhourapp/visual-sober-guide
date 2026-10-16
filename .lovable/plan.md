# Approved: Privacy Phase 1.1, 1.2, 1.3, 1.5 only

This follows your Oct 16, 22:42 approval message word for word, including the 12 extra requirements. Approving this card is what unlocks editing. No publish, no deploy, no Android build. Billing, the Privacy Policy, Play Console and native files are not touched.

## Already confirmed (read-only)
- **AI caller inventory, 9 calls:**
  - `pick.tsx`, `blueprint.tsx`, `game-plan.tsx`, `MomentResult.tsx`, `SpiritualFlow.tsx`
    → `generateAdventures`
  - `animals.tsx` → `generateAnimalIdeas`
  - `confidence.tsx` → `generateConfidenceChallenge` and `confidenceQuickHelp`
  - `guide.tsx` → `askGuide`
  
  No other cloud-AI caller exists. `nearby.functions.ts` uses Maps only. `companion.tsx` uses local replies.
- **Deploy check:** server-function edits run in the editor preview right away. They reach the live site only when you publish.
- **Voice header right now:** `Cache-Control: public, max-age=86400, immutable`.

## 1.1 Minimize (`src/lib/ai-payload.ts`, used by every call site)
- **Triggers:** only exact matches to the built-in trigger list are sent, as tags. Typed triggers are never sent. Saved triggers are not changed.
- **Confidence:** the `intimacy` input is removed. Only the tapped goal option is sent.
- **No longer sent:** `cause`, liked/rejected lists, `seen`, and mood (adventures and animals). Repeats are filtered on the phone after the reply.
- **Faith:** `faithTradition`, `readingStyle` and `faithMoment` are sent only from the Faith & Quiet faith-reading request. Other screens send `spiritual` (on/off) only.
- **Guide:** sends at most 3 messages:
  - first question: `user`
  - later: `user / assistant / user`
  
  The conversation always ends with the current `user` message and never starts with `assistant`. Failed or empty assistant replies are dropped along with their question.
- **Redaction** for Guide and other typed text:
  - What gets replaced with `[removed]`: email addresses, phone numbers, and saved contact names (whole word, case-insensitive, at least 3 letters).
  - A code comment will state this is risk reduction only, not a guarantee.
- **Server compatibility:** the server functions accept and ignore the old fields (`intimacy`, `cause`, `liked`, `rejected`, `seen`, `mood`, and tradition outside faith). Guide trims to the last 3 messages instead of rejecting longer requests.

## 1.2 AI choice
- **`src/lib/ai-consent.ts`:**
  - Saves the choice as `nsh.ai-consent` (`yes` / `no`). Nobody starts as `yes`.
  - A shared guard wraps every one of the 9 calls, including ones that run when a screen loads.
  - Closing the sheet without choosing sends no AI request and stores nothing, and the sheet can appear again later.
- **`src/components/AiChoiceSheet.tsx`:**
  - Same drawer style as the medical disclaimer, with two equal-weight buttons: "Use AI ideas" and "Use built-in ideas".
  - The working copy names each category actually sent, in plain words, checked against the final field list: time, energy, body and movement, budget, alone or with people, interests, built-in trigger tags, the goal tapped in Dating & Confidence, the tradition and reading style in Faith & Quiet, and Guide typed text with the redaction limits.
  - It says the choice doesn't cover Listen or Find Nearby.
- **You screen:** one row, "AI ideas & Guide". Turning it on opens the same sheet, and `yes` is saved only when the person taps "Use AI ideas".
- **Wipe:** `src/lib/wipe.ts` already removes every `nsh.*` key, so `nsh.ai-consent` is covered with no code change. A test will confirm it.

## Fallbacks (AI off, AI failed, or nothing left after filtering)

| Screen | Existing fallback | Plan |
|---|---|---|
| Picked for you | `pick.tsx` `rankedFor` | Wire it in |
| Moment result | `MomentResult.tsx` `rankedFor` | Wire it in |
| Blueprint | `blueprint.tsx` `rankedFor` | Wire it in |
| Game plan | `game-plan.tsx` `fallbackPlays` | Wire it in |
| Faith & Quiet | `SpiritualFlow.tsx` `faithFallbackCards` / `secularFallbackCards` | Wire it in |
| Animals | `animals.tsx` `fallbackCards` | Wire it in after checking it's adequate; mark BLOCKED if not |
| Dating & Confidence (both calls) | none | **BLOCKED.** Neutral AI-off state only: an "AI ideas are off" line, a link to turn them on in You, and a back link. No new cards |
| App Guide | existing offline reply | Reuse it, plus the line "Turn on AI ideas in You." |

## 1.3 Voice
- `routes/api/voice.ts` sends `Cache-Control: no-store` and `Pragma: no-cache`.
- The memory-only clip list in `lib/voice.ts` stays.
- I'll check for any other place NSH might keep audio: service worker, Cache API, localStorage, IndexedDB, CDN config. Anything found gets reported, not redesigned.

## 1.5 Tests and checks
- **New tests:**
  - `ai-payload.test.ts`: every requested assertion, including email and phone redaction, accepted false positives, Guide roles and limits, and every call site using the shared builder.
  - `ai-consent.test.ts`: no AI call before a choice, after dismissal, or with `no`; a non-empty fallback at every site; old payloads still accepted.
  - `wipe.test.ts`.
- **Extended:** `voice.test.ts` checks for `no-store`. All provider calls are mocked.
- **Commands:** `bunx vitest run`, `bunx tsgo --noEmit`, and `bunx eslint` on the changed files.
- **Files:** only the authorized list, plus the new tests. If anything else turns out to be needed, I stop and report it.

## Final report
The 17 points you listed, then stop.
