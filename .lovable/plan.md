# Shorten the AI choice sheet (two layers)

Confirmed in code: requests go to the Lovable AI Gateway (`ai.gateway.lovable.dev`) using Google Gemini models (`google/gemini-3.6-flash`). `ai-payload.ts` already drops GPS, typed cause, liked/rejected history, mood and the separate intimacy field.

## First layer (what shows when the sheet opens)
- Title: "AI ideas & Guide"
- The three short paragraphs you gave, word for word.
- A small text-style button: SEE WHAT'S SENT
- The two current buttons, worded USE AI IDEAS / USE BUILT-IN IDEAS, placed right under the text so all of it fits on a phone without scrolling.

## Second layer (SEE WHAT'S SENT)
- Opens inside the same sheet, replacing the short text, with a BACK button. The choice buttons stay visible.
- Content:
  - Where requests go: Lovable AI Gateway, then Google Gemini. Those services may keep requests under their own policies.
  - What may be sent, by feature: time, energy, body and movement, budget, alone or with people, mobility, interests, trigger/feeling tags you pick, whether faith matters; Moment: the place category you pick (like home alone, in my car, at work; not GPS) and urge level; Animals: pet choice and home/out; Dating & Confidence: the confidence goal you pick; Faith & Quiet: tradition, reading style, what you need, how you feel; Guide: what you type.
  - What isn't added: saved name, photo, contacts, stories, wins, GPS location.
  - The Guide warning, worded as you gave it.
  - Listen (read aloud) and Find Nearby (Google Maps) work separately from this choice.
- Never says mood, typed cause, liked/rejected history, separate intimacy choices, GPS or precise location are sent; no claims about deletion, privacy or training.

## Behavior
- SEE WHAT'S SENT and BACK only switch the view. No storage, no answer, no request.
- Closing the sheet still means "dismiss": stores nothing, sends nothing. The detail view resets to the short view next time.
- Both choice buttons call the same code as today. No change to storage, requests, redaction, providers, Listen, Maps, policy pages, billing, packages, database or native files.

## Technical details
- `src/components/AiChoiceSheet.tsx`: replace `AI_CHOICE_COPY` with `AI_CHOICE_SHORT` (3 paragraphs) and `AI_CHOICE_DETAIL` (sections); local `useState` toggle `showDetail`, reset when `open` becomes false; detail area scrolls (`max-h` ~45vh) only in the second layer. `answerAiChoice` calls unchanged.
- New `src/__tests__/ai-choice-sheet.test.tsx`: render the sheet open with consent unanswered and a mocked AI function pending via `withAiConsent`; assert short copy exact; click SEE WHAT'S SENT then BACK, assert detail reachable, storage still null, waiter still pending, AI mock not called; USE AI IDEAS stores "yes" and runs AI once; USE BUILT-IN IDEAS stores "no" and no call; dismiss stores nothing and no call; detail text contains "Lovable AI Gateway" and "Google Gemini" and does not claim GPS/mood/cause/liked/rejected/intimacy are sent.
- Existing tests in `ai-consent.test.ts` / `ai-consent-host.test.ts` stay as is.

## Files that change
- `src/components/AiChoiceSheet.tsx`
- `src/__tests__/ai-choice-sheet.test.tsx` (new)

Preview only. Not published.
