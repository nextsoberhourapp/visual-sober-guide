# Final content + Guide privacy cleanup (Preview only, do not publish)

## Pre-check results (already verified, read-only)
- Label lookup: every label lives only in `src/lib/secular-quotes.ts`. The AI is given candidates built from that list (`pickSecularCandidates`), and the server matches the AI's pick back to the same list (`findSecularBySource` in `src/lib/adventures.functions.ts`). No old label is hardcoded anywhere else in the app. The only other copy is one test (`src/__tests__/faith-deck.test.ts`, line 142), which gets updated. Safe to proceed; lookup logic is not changed.
- Note: the lookup tries an exact match first, then a partial match. With unique "Idea to try: [topic]" labels, exact matches always resolve correctly.
- "Cold water reset" exists only in `src/lib/secular-fallbacks.ts` (not in the faith file):
  - Title: "Cold water reset"
  - Why: "Cold on the face slows everything down fast."
  - Steps: "Run the tap cold." / "Splash your face twice." / "Sit still for one minute."
- "Stairs and sky" exists in both fallback files.
- Triggers timer title: `src/routes/triggers.tsx` line 66 sends "Ride out the craving".

## 1. Backup card wording (`secular-fallbacks.ts`, `faith-fallbacks.ts`)
| Card | Before | After |
|---|---|---|
| Stairs and sky (both files) | "Effort plus a view beats a craving." | "Effort plus a view can help reset the moment." |
| Change the room | "Same urge, weaker in a different space." | "A different space can change how the moment feels." |
| Bike it off | "Distance puts space between you and the urge." | "Distance puts space between you and the feeling." |
| Photo walk | "Looking for good shots finds them." | "Looking for good photos helps you find them." |
| Cold water reset, title | "Cold water reset" | "Cool water reset" |
| Cold water reset, why | "Cold on the face slows everything down fast." | "Some people find a splash of cool water helps them feel calmer." |
| Cold water reset, step 1 | "Run the tap cold." | "Run the tap cool." |
Other steps unchanged.

## 2. Science/body lines (`secular-quotes.ts`, text only)
| Before | After |
|---|---|
| "Cold water on the face slows the heart rate — a fast physical reset." | "Some people find a splash of cool water helps them feel calmer." |
| "Cravings rise, peak and fade like a wave, usually inside about twenty minutes." | "Strong feelings often rise and then ease. Doing something else for a while can help you get through the moment." |
| "Changing rooms changes cues — the same urge is weaker in a different space." | "Changing rooms can change how a moment feels." |
| "Doing something with your hands takes up the same mental space a craving needs." | "Doing something with your hands can give your mind somewhere else to go." |
| "Helping one person reliably lifts your own mood more than doing something for yourself." | "Many people find that helping someone else helps them feel a little better too." |
| "Breathing out longer than you breathe in shifts the body toward calm within a couple of minutes." | "Some people find that slow breathing with a longer exhale helps them feel calmer." |
| "A brisk ten-minute walk can lift mood for a couple of hours afterwards." | "A short walk can be a simple way to change your surroundings and reset the moment." |
| "Daylight early in the day steadies sleep and mood better than anything on a screen." | "Getting outside in daylight can be a simple way to change your environment and start the day differently." |

Verbatim quotes and scripture untouched.

## 3. Nine labels
breathing research -> "Idea to try: breathing"; affect-labeling -> "naming the feeling"; dive-reflex -> "cool water"; urge-surfing -> "riding it out"; exercise -> "a short walk"; cue-exposure -> "a new room"; attention -> "busy hands"; wellbeing -> "helping someone"; circadian -> "daylight" (all prefixed "Idea to try: "). Kept: Stoic philosophy, William James (x2), grounding practice.

## 4. Triggers timer title
`src/routes/triggers.tsx`: timer title "Ride out the craving" -> "Take a breather". Button label, duration (15 min), route unchanged.

## 5. Guide notice (`src/routes/guide.tsx`)
- Exact text in an exported constant, shown as a `<p id="guide-privacy-notice">` directly above the text box inside the form, `text-sm text-muted-foreground`.
- Input gets `aria-describedby="guide-privacy-notice"` (and an `aria-label`). Input and Send button move into an inner row; nothing else changes.
- Contrast checked in Light and Dark with a browser check; if under 4.5:1, use `text-foreground` instead.
- Not dismissible, no modal, no new consent step, no redaction promise.

## 6. Tests
- New render test (`src/__tests__/guide-notice.test.tsx`): notice rendered with empty input, appears before the input in the document, input's `aria-describedby` points to it.
- Label test: each of the nine new labels resolves via `findSecularBySource` to its exact stored line; all labels unique; none contain "research".
- Library test additions from the prior plan (no craving/urge/shot words in backup cards; no "heart rate", "reliably", "proven", "studies show", "better than", "for a couple of hours", or number+"minutes" in science lines).
- Update faith-deck test label. Run targeted tests, full suite, type check.

## 7. No-touch
Security, limits, owner sign-in, visitor check, Maps, Voice, billing, AI payloads/consent, analytics, database, packages, native files, appearance, ranking, IDs/counts, saved-data keys, location. Nothing published.
