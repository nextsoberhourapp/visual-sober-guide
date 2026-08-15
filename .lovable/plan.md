# Verified scripture library, matched to the moment

Right now the spiritual lane asks the AI to produce a passage and its citation on the fly. That usually works, but it can drop a quote entirely when the model isn't confident, and nothing checks the wording. This plan replaces "the model remembers a verse" with "the model picks from a vetted list we control."

## What you get

- A hand-checked set of passages per tradition — Christian, Catholic, Jewish, Muslim, Buddhist, Spiritual-not-religious — every one uplifting, none about punishment, shame or sin.
- Each passage is tagged by **theme** so it fits the moment: steady me, courage, be still, hope, gratitude, creation and outdoors, making things with my hands, serving someone, not alone, start again.
- Each passage is also tagged by **energy**, so a stillness verse never comes back with a hike, and a creation verse never comes back with sitting in the dark.
- The activity is written to match the passage that was chosen, not the other way round — so the verse and the thing you do belong together.
- Reading style still applies: short verse, story or parable, plain meaning, or poetic — the same passage is presented in the style you picked, and story mode pulls from the parable/narrative-tagged entries.

## Coverage per tradition (roughly 12-16 passages each)

- Christian: Psalms, Proverbs, Isaiah, Gospels, Philippians, Romans — stillness, courage, renewal, service.
- Catholic: the same Biblical core plus a few well-known saint lines (Francis, Teresa of Ávila, Ignatius) and liturgical phrases.
- Jewish: Tanakh (Psalms, Proverbs, Deuteronomy, Micah) and Pirkei Avot — repair, presence, one step at a time.
- Muslim: Quran (Ar-Ra'd 13:28, Ash-Sharh 94:5-6, Al-Baqarah 2:286) and widely accepted hadith on patience, kindness, small consistent deeds.
- Buddhist: Dhammapada and well-known suttas — mind, this moment, loving-kindness, effort.
- Spiritual, not religious: Rumi, Mary Oliver, Thoreau, Whitman, Marcus Aurelius — nature, attention, beginning again. No God language.
- Other: no passage; the reflection line stands on its own.

## Matching the moment

The passage is chosen from the themes that fit what you told the app: your intent (encourage / pray or reflect / guidance / faith-based activity), your energy and body level, your time, and your cause if you named one. Example: "encourage me" at low energy on a hard night pulls a steady-me or not-alone passage with a seated reflection; "faith-based activity" at high energy pulls creation or service and gives a sunrise walk or a shift at the place you care about.

## Accuracy rules

- Only passages in the vetted list are ever shown. If nothing fits, the card shows no quote rather than a made-up one.
- Citations are stored with the text, so the source line can't drift from the wording.
- No verse of judgment, wrath, or anything that reads as a warning about drinking. Uplift only.

## Technical notes

- New `src/lib/scriptures.ts`: typed array of `{ tradition, text, source, themes[], energy[], tone, narrative }` entries, roughly 80-90 total. Pure data, no network.
- `src/lib/adventures.functions.ts`: before the AI call, select 4-6 candidate passages matching tradition + intent-derived themes + energy/body, and pass them into the prompt as the only allowed options. The model returns the chosen `quoteSource` plus an activity built around it; the server then substitutes the stored text for `quote` so the wording is always exact. If the returned source isn't in the candidate set, the quote is dropped, not repaired.
- Reading style keeps its current prompt rules; `story` prefers entries flagged `narrative`.
- `src/components/SpiritualFlow.tsx`: no layout change — the existing quote block already renders `quote` and `quoteSource`.
