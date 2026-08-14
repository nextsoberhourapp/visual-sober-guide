# Deeper spiritual guidance: scripture-matched, energy-aware, still simple

## What changes for you

The spiritual lane stays exactly as simple as it is now — pick your tradition, pick one of four needs, get one result. What changes is the quality of what comes back:

- Every result can carry **one short sacred text line** that actually matches the activity, named by its source (e.g. Psalm 46:10, Quran 13:28, Dhammapada 1). Never a wall of text — one line, plus a one-sentence "what this means for right now".
- Activities are **matched to that text**: a verse about stillness gives a quiet reflection; a verse about creation gives a walk, hike or sky-watching; a verse about serving gives a volunteering or kindness action; a verse about craft/hands gives painting, drawing or building something.
- **All energy levels covered.** Seated/low: candle, journaling, breath prayer, gratitude list. Light: slow walk, tidying for someone, sketching. Athletic/high: sunrise hike, camping prep, long walk with intention, physical service work.
- **Your interests and causes matter.** If you care about animals, outdoors, art or a specific cause, the volunteering and creative ideas point there instead of being generic.
- **Fun and unique first, homework never.** No worksheets, no coping-skill language, no drinks, mocktails, food rituals or kitchen ideas in this lane.

## Keeping it uncrowded

- Result card stays: photo, title, one line why, up to 3 numbered steps, chips.
- The sacred text sits in **one small quote block** above the steps — collapsed to one line with its source.
- No extra screens, no new tabs, no extra buttons. Show me another / Continue to my plan stay as-is.
- A short optional **"my cause" line** in Profile (free text, e.g. "animal shelter, food bank") so service ideas can be personal. One field, nothing more.

## Depth and accuracy

- The prompt asks for widely known, correctly attributed passages only, and to skip the quote entirely rather than invent one — no misquoted scripture.
- Tradition-specific sourcing: Christian/Catholic (Bible, plus saints/liturgy for Catholic), Jewish (Tanakh, Pirkei Avot), Muslim (Quran, hadith), Buddhist (Dhammapada, sutta), spiritual-not-religious (nature, poetry, universal wisdom — no religious framing), Other (neutral reflection, no text).
- Real local options (parks, trails, shelters, volunteering) keep coming from the existing nearby/maps lookup rather than a second system.

## Technical notes

- `src/lib/adventures.functions.ts`: add a dedicated spiritual prompt block used when `faithIntent` is set — tradition-specific source rules, energy/body tiering, interests-and-cause weighting, and an explicit "unique, non-generic" instruction. Extend the output schema with optional `quote` and `quoteSource` fields (nullable, no schema bounds; clamp length in code). Keep the existing drink/food ban and forced `cat: "faith"`.
- `src/lib/profile.ts`: add an optional `cause` string alongside `tradition`.
- `src/routes/profile.tsx`: single optional input for the cause.
- `src/components/SpiritualFlow.tsx`: pass `body`, `energy`, `interests` and `cause` through; render the quote block above the step list using existing tokens (`bg-surface-2`, muted source line). No layout or navigation changes elsewhere.
