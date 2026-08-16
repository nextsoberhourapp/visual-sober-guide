# Spiritual section: a real journey, not one flat card

## What's wrong today

Tapping an intent (Encourage me / Pray or reflect / Spiritual guidance / Faith-based activity) shows a single card. The AI actually returns five ideas, but you only ever see one, and "Show me another" swaps text under the same photo, so it feels like the same screen twice. The four intent photos are fixed, so a hike, a painting session and a candle reflection all look identical.

## What it becomes

- **A deck of 5, not 1.** After you tap an intent, you get a swipeable/step-through deck with a clear "1 of 5" progress bar. Every idea is one of a mixed set: one still, one creative, one outdoors, one act of service, one wildcard.
- **Each card looks different.** The photo is picked to match the idea itself (stillness, outdoors, creating, serving, gathering), so the deck reads as five different adventures instead of one recycled image.
- **Progress you can feel.** A small journey rail across the top fills as you move through the deck, with a gentle card transition on each change.
- **Quick preview strip.** Small thumbnails of the other ideas under the card so you can jump straight to the one that appeals, instead of clicking through blindly.
- **Never a dead end.** When you reach the last card, the next tap quietly fetches a fresh five in the background instead of looping the same ones. Ideas you skipped are remembered so they don't come back.
- **Honest states.** If the AI is busy or unavailable you get a short, calm line and a retry — not a blank card that says "Finding something quiet…" forever.
- **Uplift stays.** Verse block, steps, chips, Continue to my plan and Call a mentor all stay exactly where they are.

## Fixes included

- Show-me-another no longer wastes the four ideas already generated.
- The "Finding something quiet…" chip and headline stop showing when a card is loaded or when generation failed.
- Ideas you moved past are added to your rejected list so future batches stay fresh.
- Reading style and moment chips reset the deck to card 1 instead of leaving you mid-deck on stale content.

## Technical notes

- `src/components/SpiritualFlow.tsx`: keep the existing tradition / moment / reading-style / intent UI unchanged. Replace the single-result block with a deck view: index state plus a progress rail, thumbnail strip, and `card-swap` transition from `src/styles.css`. Advance past the end triggers `setBatch(b => b + 1)` prefetch rather than modulo-looping; record skipped titles via `saveProfile` rejected list (capped).
- Image selection: a small keyword->image map over existing `src/assets/faith/*.jpg` plus a few existing outdoor/creative assets already in `src/assets`, chosen from the idea's title/steps. No new generated images unless the map has a gap; if so, generate 2-3 (creating, outdoors, gathering) at the same look as the current faith set.
- Error surfacing: read `ai.data.error` (`busy` / `credits` / `unavailable`) and render a one-line message with a retry that bumps `batch`.
- No changes to `src/lib/adventures.functions.ts` prompt content or `src/lib/scriptures.ts`; the five-idea mix instruction already exists there.
