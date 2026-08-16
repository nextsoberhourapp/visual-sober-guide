# Fix repeated photos in the spiritual deck + add a listen button wherever there's real reading

## The photo problem

The spiritual deck picks a photo by keyword, but only six photos exist for the whole deck — and several of them are reused elsewhere in the app (`outside.jpg`, `art.jpg`, `gym.jpg`, `support.jpg`, `shelter.jpg`). That's why a five-card deck can show the same walking-path photo three times, as in your screenshots.

What changes:

- Add a set of new faith-lane photos so the categories are wider and each has more than one option: quiet/prayer, nature walk, sunrise/sky, water/stillness, creative/hands, service/kindness, movement, gathering with others.
- When a deck is built, every card gets a **different** photo. If two cards land on the same category, the second one takes the next unused photo instead of repeating.
- The small round thumbnail strip under the hero then shows five visibly different images, so it reads as a real journey.

## Listen button on reading-heavy screens

A single small speaker button that reads the whole card aloud (title, the "why" line, the verse and its source, then the numbered steps, in order), using the voice you already picked in Your setup. Tapping again pauses. It never autoplays unless autoplay is already on, and the text always stays on screen.

Where it goes:

- Spiritual deck card (top-right of the card, above the steps)
- Moment check-in result
- Game plan result
- I can handle this — each step's question and options
- Activity pick cards
- AI companion replies (replay button per reply)
- Guide answers

Same button style everywhere: small circular speaker icon, spinner while the audio loads, quiet inline note if the voice service is unavailable.

## Technical notes

- New assets under `src/assets/faith/` (roughly 8 new photos); `imageMap` in `src/components/SpiritualFlow.tsx` becomes category -> array of photos, plus a de-dupe pass when the deck is assembled so no image repeats within one deck.
- New `SpeakButton` component in `src/components/visual.tsx` wrapping the existing `useVoice()` hook from `src/lib/voice.ts` — no changes to `/api/voice`, the voice ids, or `VoiceBar`.
- Each screen composes the read-aloud text from data it already renders; long text goes through the existing `chunkForSpeech` helper.

## Out of scope

No layout, color, copy, navigation, or AI-prompt changes.
