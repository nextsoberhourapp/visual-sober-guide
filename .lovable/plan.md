# Dating & Confidence: borrowed confidence → real confidence

Only the `/confidence` screen and one new AI helper change. Home, nav, colors, fonts, logo, timer, subscription, voice and every other page stay exactly as they are.

## 1. What did drinking or using help you do?

Right under the existing hero photo, a small picture/icon grid asks one question: "What did drinking or using help you do?" Tap one:

Talk to people · Flirt · Dance · Stop overthinking · Feel attractive · Feel sexually confident · Join conversations · Handle rejection · Feel less awkward · Be more outgoing

Tapping one shows a short personalized sober confidence challenge built from the saved profile (energy, solo/social, triggers, body, minutes):

- One line naming what alcohol used to do for them, without shame
- One thing to say or do first (concrete, e.g. an actual opener, not "be yourself")
- One small challenge with a time on it (fits their saved minutes)

Three actions only: TRY THIS (starts the timer with this as the activity, so the existing celebration still fires), SOMETHING DIFFERENT (new challenge, same goal), HELP ME LEAVE (existing exit screen).

Cheesy affirmations, pickup lines and therapy homework are explicitly ruled out in the prompt.

## 2. Quick help row

A row of short buttons above the challenge, always visible so nothing is buried:

WHAT DO I SAY? · HELP ME JOIN IN · HELP ME FLIRT · I FEEL AWKWARD · HELP ME CALM DOWN · HELP ME LEAVE

Each returns 2-3 short lines you can use in the next minute (an actual sentence to say, a move to make). HELP ME CALM DOWN reuses the existing breathe/steady wording; HELP ME LEAVE links to the existing `/leave` screen instead of calling AI.

Every response keeps the existing LISTEN button so it can be read aloud.

## 3. Sober intimacy confidence

One tasteful block (kept behind the existing MORE OPTIONS pattern so the top of the page stays simple) for adults rebuilding intimacy confidence sober: expressing attraction, saying what you want and don't want, nerves, slowing down, being present without a drink. Non-explicit, consent-first, adult wording. Same three-choice rule.

## 4. Real places to be social

The existing "Sober date ideas" row gains a button that uses the location feature already in the app to find real nearby sober-friendly social experiences: comedy, live jazz, dance and art classes, bowling, skating, trivia, museums, sports, hiking groups, cooking classes, volunteering, open mic, community events. Bars, breweries and clubs stay filtered out by the existing block list. No location permission means no change to the page — the curated ideas simply stay.

Introverts and socially anxious users get lower-exposure options first (trivia, museum, class); highly social users get open mic, dance, comedy. Driven by the saved profile's solo/social and energy settings.

## Technical section

- New `src/lib/confidence.functions.ts` with two `createServerFn({ method: "POST" })` functions, both thin wrappers using the existing `createLovableAiGatewayProvider` and the same Gemini model the app already uses:
  - `generateConfidenceChallenge` — input: borrowed-confidence goal + profile fields (energy, body, social, minutes, triggers, interests); structured output `{ opener, challenge, why, minutes }` via `Output.object`.
  - `confidenceQuickHelp` — input: one of the six quick-help kinds + profile; output 2-3 short lines.
  - System prompt bans pickup lines, affirmations, clinical/therapy framing and explicit content; enforces consent-focused, adult, short wording; matches the challenge to the profile's social comfort level.
  - Same error handling as `guide.functions.ts`: 429/402/unavailable map to a short in-place message with the curated ideas still visible.
- `src/routes/confidence.tsx` is the only route edited: adds the goal grid, quick-help row, challenge card (reusing `PhotoCard`, `ActionButton`, `LinkButton`, `WhyChip`, `SpeakButton`, `MoreOptions` from `src/components/visual.tsx`), and the intimacy block. Existing hero, `VoiceBar`, "Pick one" cards, date-ideas row and "Start my hour" button stay.
- Nearby: calls the existing `findNearby` from `src/lib/nearby.functions.ts` with a social-experience query, wrapped in `useQuery` and only after the user taps — no location prompt on load.
- Results cached with `useQuery` per goal so re-tapping is instant; timer entry passes the challenge title as the `a` search param so `src/lib/timer-messages.ts` picks a fitting line.
- No changes to styles, profile schema, other routes, analytics or subscription logic.
