# Final content + Guide privacy cleanup (Preview only, do not publish)

## 1. Backup (AI-unavailable) ideas: wording changes
Files: `src/lib/secular-fallbacks.ts` and `src/lib/faith-fallbacks.ts`. Only the "why" lines change. Titles and steps stay the same.

| Card | Before | After |
|---|---|---|
| Stairs and sky (secular and faith) | "Effort plus a view beats a craving." | "Effort plus a view resets the moment." |
| Change the room | "Same urge, weaker in a different space." | "A different space can change how the moment feels." |
| Bike it off | "Distance puts space between you and the urge." | "Distance puts space between you and the feeling." |
| Photo walk | "Looking for good shots finds them." | "Looking for good photos helps you find them." |
| Cold water reset | "Cold on the face slows everything down fast." | "Some people find a splash of cool water helps them feel calmer." |

## 2. Health/body claims to soften
File: `src/lib/secular-quotes.ts`. These are the "Spiritual, not religious" science lines. Only the text changes. IDs, styles and themes stay the same.

| Before | After |
|---|---|
| "Cold water on the face slows the heart rate — a fast physical reset." | "Some people find a splash of cool water helps them feel calmer." |
| "Cravings rise, peak and fade like a wave, usually inside about twenty minutes." | "Strong feelings often rise and then ease. Doing something else for a while can help you get through the moment." |
| "Changing rooms changes cues — the same urge is weaker in a different space." | "Changing rooms can change how a moment feels." |
| "Doing something with your hands takes up the same mental space a craving needs." | "Doing something with your hands can give your mind somewhere else to go." |
| "Helping one person reliably lifts your own mood more than doing something for yourself." | "Many people find that helping someone else helps them feel a little better too." |

## 3. Guide privacy notice
In `src/routes/guide.tsx`, add one short line of small, quiet text directly above the Guide text box, inside the same form. It's always visible, before anyone types. It isn't a pop-up, doesn't block anything and doesn't add a new permission step. The exact text:

"What you type is sent to an outside AI service. Leave out names, contact details and anything you'd rather keep private."

Nothing about what Guide sends, or how AI permission works, changes.

## 4. Tests
Extend `src/__tests__/library.test.ts` only:
- Backup cards (secular and faith, every "why" and title) must not contain craving, cravings, urge, urges, shots or shot as whole words.
- The science lines must not contain "heart rate", "reliably", "proven", "studies show", "better than", "for a couple of hours", or a number followed by "minutes".
- No secular label contains the word "research", and every secular label is unique.
- The Guide page source must contain the exact notice sentence.

Update `src/__tests__/faith-deck.test.ts`: the existing check that a summary label is not verbatim uses "Idea from breathing research"; it changes to "Idea to try: breathing".

These checks apply only to these lists. Other screens can keep the words where they fit.

## 5. Three more health/body claims softened
File: `src/lib/secular-quotes.ts`. Text only.

| Before | After |
|---|---|
| "Breathing out longer than you breathe in shifts the body toward calm within a couple of minutes." | "Some people find that slow breathing with a longer exhale helps them feel calmer." |
| "A brisk ten-minute walk can lift mood for a couple of hours afterwards." | "A short walk can be a simple way to change your surroundings and reset the moment." |
| "Daylight early in the day steadies sleep and mood better than anything on a screen." | "Getting outside in daylight can be a simple way to change your environment and start the day differently." |

## 6. "Idea from … research" labels
Audit result: the app contains no citation, study or reference for any of these lines. So every label that names research changes to a neutral label. No sources are invented.

| Before | After |
|---|---|
| "Idea from breathing research" | "Idea to try: breathing" |
| "Idea from affect-labeling research" | "Idea to try: naming the feeling" |
| "Idea from dive-reflex research" | "Idea to try: cool water" |
| "Idea from urge-surfing research" | "Idea to try: riding it out" |
| "Idea from exercise research" | "Idea to try: a short walk" |
| "Idea from cue-exposure research" | "Idea to try: a new room" |
| "Idea from attention research" | "Idea to try: busy hands" |
| "Idea from wellbeing research" | "Idea to try: helping someone" |
| "Idea from circadian research" | "Idea to try: daylight" |

Each label keeps a short topic after "Idea to try" because the app uses the label to find the exact stored wording the AI picked. Nine identical "Idea to try" labels would make it show the wrong line. These stay "summary" lines, never shown in quotation marks.

Kept, because they name an idea's origin, not research: "Idea from Stoic philosophy", "Idea from William James" (two lines), "Idea from grounding practice".

Outside backup-card scope, kept as is:
- The Triggers button timer title "Ride out the craving"
- The Win screen line "That urge showed up and you outlasted it."
- The Guide header line "For cravings, use the sober companion."
- The Moment question "How strong is the urge?"
- The companion line "This is the loud part, and it fades."
- The "Craving" option in Faith and in Myself

## 6. Checks and no-touch
- Run the library test, the full suite and the type check.
- No changes to: ranking, prompts, AI payloads, consent, the limits, owner sign-in, the visitor address check, Maps, Voice, billing, saved-data keys, the database, packages, native files, analytics, appearance, or idea IDs and counts.
- Nothing is published.
