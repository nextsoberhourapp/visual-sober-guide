# Not Spiritual = a real secular path

Right now the faith screen only has faith backgrounds (Christian, Catholic, Jewish, Muslim, Buddhist, Spiritual, and "Other / prefer not to say"). Whatever is picked, the same screen follows: Short verse / Story or parable / Poetic reading styles, and Encourage me / Pray or reflect / Spiritual guidance / Faith-based activity, plus a scripture quote on every card. So a person who is not spiritual still gets religious content.

## What changes

Only inside the not-spiritual path.

**1. A clear way to say it**
Add "Not spiritual" as an explicit choice on the faith-background screen (alongside the existing ones, which stay exactly as they are). Picking it also turns the profile's Faith ideas setting off, so the choice sticks. If Faith ideas is already off in the profile, this path is used automatically.

**2. Secular "How do you want this said?"**
Replaces Short verse / Story or parable / Poetic in this path only:
- Short quote
- Plain meaning
- Science-based
- Philosophy

**3. Three action choices, nothing more**
- ENCOURAGE ME
- HELP ME RESET
- GIVE ME SOMETHING TO DO

The "Where you are right now" feeling chips (Craving, Anxious, Lonely, Angry, Celebrating) stay — they are not religious.

**4. Secular content**
- The card quote comes from a new hand-checked, verified quote library: Marcus Aurelius, Seneca, Epictetus, Viktor Frankl, William James, Carl Sagan, Maya Angelou and similar. Nothing invented. Where a line cannot be verified word-for-word, it is written as a plain summary with no quotation marks and no fake citation.
- A ready-to-go fallback deck of secular ideas (breathing, grounding, music, writing, art, movement, going outside, changing rooms, focusing on what you can control, a short reflection) so the page is never empty.
- The AI request for this path is told plainly: no prayer, scripture, faith or religious language, and it may only use quotes from the approved secular list.

**5. Hard rule**
While the user is on the not-spiritual path, no prayer, scripture, verse, parable or faith wording appears anywhere on the screen — including the chips, the card, the steps and the fallback copy. The existing religious experience is untouched for everyone who chooses a faith background.

## Not touched

Pages, layout, colors, fonts, images, buttons, navigation, voice, subscriptions, login, database, permissions, safety features, app packaging and Google Play setup all stay as they are.

## Technical notes

- `src/components/SpiritualFlow.tsx`: add a secular branch — separate reading-style chips, three intents, secular copy, and pass a secular flag to the AI call. Faith branch untouched.
- New `src/lib/secular-quotes.ts` (verified quotes/ideas, same shape as `scriptures.ts`) and secular seeds added alongside `src/lib/faith-fallbacks.ts`.
- `src/lib/adventures.functions.ts`: add a secular-intent prompt block mirroring the faith block, with the approved secular quote list and an explicit no-faith rule.
- `src/routes/profile.tsx`: the Scripture reading style row shows the secular labels when Faith ideas is off; no layout change.
