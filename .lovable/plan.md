# Plain, simple activity titles everywhere

Titles like "Window Greenery Breath Meditation" are too clever and hard to scan. Every activity title should read like something a friend would say out loud.

## The new title rule

- 2 to 4 everyday words, max about 24 characters.
- Plain words only: walk, sit, breathe, call, write, look, clean, stretch, light a candle.
- No jargon or stacked nouns: no "meditation", "mindfulness", "ritual", "protocol", "reset sequence", "greenery breath".
- Says what you actually do: "Look out the window", "Slow walk outside", "Write three lines", "Light one candle".
- The one-line "why" underneath stays short and plain too — no big words, no therapy language.
- Steps stay as they are: short, numbered, one action each.

## Where this applies

- AI-generated activities (spiritual deck, Do tab picks, moment check-in first move, game day plans).
- The ready-made backup cards used when the AI is busy.
- A safety net: if a title still comes back long or complicated, the app shortens it to the plain version before showing it, so nothing complicated ever reaches the screen.

Nothing else changes — same images, layout, voice buttons, flow and navigation.

## Technical notes

- `src/lib/adventures.functions.ts`: replace the title rule in the system prompt with the plain-language rule above (2-4 common words, no abstract nouns, verb-led, banned-word list), and add a matching plainness rule for the `why` line.
- New small helper (in `src/lib/profile.ts` or a tiny `src/lib/plain-title.ts`): trims titles over ~24 characters or containing banned words down to a short verb-led phrase; applied where AI results are mapped into cards in `SpiritualFlow.tsx`, `pick.tsx`, `moment.tsx`, `game-plan.tsx`.
- `src/lib/faith-fallbacks.ts`: reword any fallback titles that break the rule (e.g. "Porch light gratitude" -> "Say three thank-yous").
