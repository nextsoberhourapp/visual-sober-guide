# AI and Voice Data-Flow Inventory (read-only, current code)

No code changes. Nothing published. Each item below was checked in the current source. Anything the code cannot prove is marked CANNOT BE DETERMINED FROM CODE.

## 1. AI call sites

Searched for: `ai.gateway`, `LOVABLE_API_KEY`, `createLovableAiGatewayProvider`, `streamText`/`generateText`, `createServerFn`, and direct provider SDKs.

- One gateway helper: `src/lib/ai-gateway.server.ts` (`baseURL https://ai.gateway.lovable.dev/v1`, sends `Lovable-API-Key` and `X-Lovable-AIG-SDK` headers).
- **5 AI server functions, 5 model calls**, all `streamText` with `gateway("google/gemini-3.6-flash")`:

| # | Server function | File | Screens (callers) |
|---|---|---|---|
| 1 | generateAdventures | src/lib/adventures.functions.ts | Picked for you (pick.tsx), Moment result (MomentResult.tsx), Faith & Quiet (SpiritualFlow.tsx), Blueprint (blueprint.tsx), Game plan (game-plan.tsx) |
| 2 | generateAnimalIdeas | src/lib/animals.functions.ts | Animals (animals.tsx) |
| 3 | generateConfidenceChallenge | src/lib/confidence.functions.ts | Dating & Confidence (confidence.tsx) |
| 4 | confidenceQuickHelp | src/lib/confidence.functions.ts | Dating & Confidence (confidence.tsx) |
| 5 | askGuide | src/lib/guide.functions.ts | App guide (guide.tsx) |

- That makes 9 client caller sites in 8 files. Moment, Faith, Blueprint, Pick and Game plan don't have their own AI functions; they all use generateAdventures.
- No other callers were found. The **Sober companion** (companion.tsx) is **not AI**: it answers with a built-in `reply()` on the device.
- `LOVABLE_API_KEY` is also read in `nearby.functions.ts`, but only for the Google Maps connection. No AI model is called there.
- No AI call skips the Lovable AI Gateway, and no AI provider is called directly.
- Model in code: only `google/gemini-3.6-flash`. The actual downstream provider, failover and routing: CANNOT BE DETERMINED FROM CODE.

## 2. Data path (same for all 5)

```text
screen -> build*Request() (client, ai-payload.ts) -> withAiConsent() gate
-> POST server function -> inputValidator: sanitize*Input() rebuilds every field
-> prompt built on the server -> Lovable AI Gateway (gets the full prompt and response)
-> google/gemini-3.6-flash -> structured output -> server adds ids -> screen
```

Lovable infrastructure receives the full prompt and response text. That follows from the gateway being the request target. What it keeps beyond that: CANNOT BE DETERMINED FROM CODE.

## 3. Exact fields sent (all FIXED-CHOICE unless marked)

All fields are rebuilt on the server from allowlists in `ai-payload.ts`. Unknown values fall back to a default or to null.

- **generateAdventures, kind "ideas"** (Pick, Moment, Blueprint, Game plan): energy (low/med/high), body (seated/light/athletic), minutes (number, capped at 240), budget, social, mobility, spiritual (true/false), triggers (9 fixed tags, max 8), interests (8 fixed categories), cat.
  - Moment adds: place (7 fixed place types), urge (mild to out of control), alcoholNear, supportTone.
  - Game plan adds its own fixed place, alcoholNear and tone lists. No urge.
- **kind "faith-reading"**: the profile fields above plus faithTradition (6), faithIntent (4), readingStyle (4), faithMoment (5), supportTone "spiritual". Faith fields are kept only for this kind.
- **kind "secular-reading"**: secularIntent, secularStyle, faithMoment, supportTone "straight".
- **generateAnimalIdeas**: pet, place (home/out/any), vibe, minutes, budget, energy, body, social, mobility, interests, triggers.
- **generateConfidenceChallenge**: goal (13 fixed options) plus energy, body, social, minutes, triggers, interests. The prompt says "What drinking or using helped them do: {goal}". That means **what drinking used to help with is sent, as the fixed goal choice**.
- **confidenceQuickHelp**: kind (say/join/flirt/awkward/calm) plus the same profile fields.
- **askGuide**: **FREE-TEXT**. Up to 3 messages (previous question, previous reply, current question), each up to 2000 characters, redacted first.

Checklist of what can and can't be sent:
- **Can be sent, fixed choices:** recovery context (urge, alcohol nearby, "I already started drinking"), triggers, urge strength, faith (spiritual flag, faithTradition, readingStyle, faithMoment, need/intent), feeling (faithMoment), the confidence goal, interests, time, energy, mobility, budget, social choice, selected place type, home/out, pet.
- **Never sent:** mood, the typed "cause", saved name, photo, contacts, trusted-contact names, phone numbers, email addresses, stories, wins, saved spots, liked/rejected history.
- **Location:** GPS, Maps search or location data, city, place name, Google place categories and any other value derived from location **cannot enter any AI payload**. No request builder or sanitizer has a location field. Moment's "in my car" is a fixed button choice, not location.
- **Free text can still reach AI only through the Guide.**

## 4. Guide redaction (`redactText`)

- **What it removes:**
  - Email-shaped words (anything containing @ followed by a dot).
  - Phone-shaped runs of 7 or more digits.
  - Saved contact names, whole words, 3 or more letters. This only happens on the device, because `buildGuideRequest` is passed the contact names.
- **What it misses:** the server runs the redaction again but has no contact names, so it only catches emails and phone numbers. It does not remove:
  - names that aren't saved as contacts, nicknames, or names shorter than 3 letters
  - addresses and street names
  - phone numbers with fewer than 7 digits, or written out in words
  - emails written like "name at mail dot com"
  - recovery or health details
- **Guarantee:** none. The code is labeled "RISK REDUCTION ONLY — NOT A GUARANTEE."
- **Logs:** server logs record only `error.name` (or "no object"). They never include the prompt, Guide text, typed text or request fields. The general error capture (`error-capture.ts`, `server.ts`) logs any error object it catches. No AI function puts user text into its errors, but whether the AI SDK's own errors contain the prompt CANNOT BE DETERMINED FROM CODE.

## 5. Storage, logging and caching

**A. What NSH itself stores**
- **Saved AI replies on the phone (finding):**
  - Successful AI replies are saved in localStorage under `nsh.query-cache` for up to 1 hour (keys: adventures, blueprint-plan, moment, faith, animals, game-plan, confidence-challenge, confidence-help).
  - Each saved entry's label includes the request choices. For Moment that means minutes, place type, urge, alcohol nearby, trigger and tone. For Pick it means the profile fields and the trigger tags.
  - So **fixed-choice recovery details sit on the device for up to 1 hour**.
  - Guide replies, Maps results and companion chat are not saved there. Guide messages exist only on screen.
- **No database storage of AI content.** The only database table written is `message_events` (timer message, activity title, minutes). It isn't AI content and is cleared after 30 days.
- **Not used:** sessionStorage and service workers (none in the project). There's no offline cache beyond `nsh.query-cache`.
- **Web addresses:** `/pick?k=` (category token, e.g. "scenic"), `/moment?m=` (minutes only) and `/nearby?k=scenic|meetings`. Trigger tiles don't put trigger names in the address. No free text goes into any address.
- **Analytics:** no AI content goes to NSH analytics. What Lovable-hosted analytics collects: CANNOT BE DETERMINED FROM CODE.
- **Run IDs:** the gateway's run ID is read on the server and never returned, logged or stored by NSH.

**B. Lovable infrastructure.** The gateway may log requests: its request logs record model, tokens, cost and a `payload_state` that may include the redacted body. How long that is kept and who can see it: CANNOT BE DETERMINED FROM CODE.

**C. The AI provider's own data keeping: CANNOT BE DETERMINED FROM CODE.**

## 6. AI consent

- **Storage:** the key is `nsh.ai-consent`. Only the literal value "yes" allows AI.
- **Default:** nobody starts opted in. A missing or unexpected value counts as unanswered.
- **When it's checked:** all 9 callers wrap their call in `withAiConsent`, including the Guide. No AI call can happen before an explicit "yes".
- **Built-in ideas:** choosing them stores "no" and returns "off" without making any request.
- **Closing the sheet:** stores nothing and sends nothing. Requests waiting on the sheet resolve as "off".
- **Leaving the screen:** the request is cancelled. If no screen is left that can show the sheet, all waiting requests resolve as "off".
- **Requests already sent (finding):** once a request has left the phone it is not re-checked. Changing consent or leaving the screen cancels the browser side, but the server or provider may still finish the work.
- **Server side (finding): consent is enforced on the phone only.** The server functions don't check consent. A tampered client can call them directly, but it can only send allowlisted fixed choices, plus Guide free text (emails and phones redacted on the server).
- **Older clients:** legacy fields (mood, liked, rejected, cause, intimacy, seen) are accepted and dropped.
- **Delete Everything:** removes every `nsh.*` key, including consent and the saved AI replies, and resets the in-memory consent state.
  - **Finding:** the app's in-memory copy of recent AI replies is not cleared. That copy can show again during the same visit, and the saver can write it back into `nsh.query-cache` until the page is reloaded.

## 7. Providers

The code configures: NSH server function -> Lovable AI Gateway (`ai.gateway.lovable.dev/v1`) -> `google/gemini-3.6-flash`. That is the only model name in code. The real downstream provider, data keeping, failover and routing: CANNOT BE DETERMINED FROM CODE. No AI feature skips the gateway.

## 8. Voice / Listen

- **Path:** `src/lib/voice.ts` -> `POST /api/voice` (same site) with body `{ text, voice }` -> `src/routes/api/voice.ts` -> ElevenLabs. The ElevenLabs address carries only `output_format=mp3_44100_128`. No text goes into any web address.
- **ElevenLabs settings:** model `eleven_turbo_v2_5`, `enable_logging` **not sent**. The three voices: Calm = Lily `pFZP5JQG7iQjIQuC4Bku`, Warm = Jessica `cgSgspJ2msm6clMCkdW9`, Steady = Brian `nPczCjzI2devNBz1zQrb`. Text is limited to 2500 characters per request; the phone splits it into pieces of about 900.
- **Text that gets read aloud:**
  - fixed screen lines
  - AI idea title, why and first step (Pick, Moment, Faith, Game plan)
  - Confidence lines
  - Guide replies longer than 120 characters. Only replies are read; the user's typed questions aren't, but a reply can repeat what the user wrote.
  - Sober companion's built-in replies
  - stories (line and name)
  - the Win screen text
  - Blueprint "Read my plan aloud"
- **Recovery-related text can be sent to ElevenLabs.** For example a "Help me right now" result or a craving reply.
- **Finding: Blueprint's read-aloud includes the saved trusted contact's name** ("If it gets loud, text {name}.") and the saved drink name.
- **Maps content:** none can reach read-aloud. The Blueprint read-aloud text deliberately has no place fields. Nearby and saved spots have no Listen button.
- **The audio itself:**
  - The audio comes back as `Cache-Control: no-store` and `Pragma: no-cache`.
  - The phone keeps an in-memory copy for replay until the app closes. Nothing is written to storage.
  - Server logs record only the ElevenLabs status code on failure.
- **ElevenLabs' own data keeping: CANNOT BE DETERMINED FROM CODE.**

## Findings to consider before release (no changes made)

1. AI replies and the Moment and profile choices behind them are saved on the phone for 1 hour in `nsh.query-cache`.
2. Delete Everything doesn't clear the in-memory copy of recent AI replies, so it can be saved back until the page reloads.
3. AI consent is checked on the phone only. The server functions don't check it.
4. Guide redaction is best-effort. The server pass can't remove contact names.
5. Blueprint's read-aloud sends the trusted contact's name to ElevenLabs.
6. Requests that already reached the server can still finish after the person leaves the screen or turns AI off.

Your message was cut off at "exact voice". Section 8 lists the exact voice settings above. If you meant something else there, tell me.

## Files read
ai-gateway.server.ts, adventures.functions.ts, animals.functions.ts, confidence.functions.ts, guide.functions.ts, ai-payload.ts, ai-consent.ts, query-persist.ts, wipe.ts, analytics.functions.ts, error-capture.ts, nearby.functions.ts, voice.ts, api/voice.ts, plan-text.ts, and routes guide, companion, profile, pick, blueprint, animals, confidence, game-plan, plus MomentResult and SpiritualFlow.
