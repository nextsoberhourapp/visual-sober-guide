# AI Adventure Suggestions

Turn the "Picked for you" flow into a real AI-powered adventure generator that invents fresh, unique sober activities from the user's profile — instead of only ranking the fixed 21-item list.

## What changes for the user

- On the pick screen, suggestions are generated live by AI using their saved setup: mood, energy, minutes (15/30/60), budget, solo vs. people, mobility, faith, triggers, and everything they've liked or rejected.
- Every suggestion reads like a small adventure, not a chore: a short punchy title, one line of "why this, right now", and one concrete first step.
- Body-type and energy inclusive by design. The prompt asks for options across the range — couch-level (no standing, no gear), light (short walk, hands-only), and athletic (sweat, distance) — and never suggests anything the profile's mobility/energy setting rules out.
- Same three choices, unchanged: TRY THIS / SHOW ME ANOTHER / SOMETHING DIFFERENT. Liking or rejecting feeds straight back into the next generation, so the app learns during the moment.
- Each AI suggestion still gets a matching photo, picked from existing assets by category — no blank cards.
- If AI is slow or unavailable, the current ranked list shows instead, so the screen never dead-ends during a craving.

## New: a short "adventure setup" step

The profile screen gets a small set of visual choices feeding the AI (no long forms):
- Energy right now: low / medium / high
- Body & movement: seated-friendly / light movement / full athletic
- Time: 15 / 30 / 60
- Solo or with people, free or cheap, faith on/off

These map onto the existing profile fields already stored on the device, plus one new "body" field.

## Technical section

- Add `body: "seated" | "light" | "athletic"` to the `Profile` type in `src/lib/profile.ts` (default `"light"`), persisted in the same `nsh.profile` localStorage record.
- New server function `src/lib/adventures.functions.ts` using `createServerFn({ method: "POST" })`:
  - Reads `LOVABLE_API_KEY` inside the handler; provision it with the AI key tool if absent.
  - Calls the Lovable AI Gateway via `@ai-sdk/openai-compatible` (helper in `src/lib/ai-gateway.server.ts`) with a Gemini chat model, `streamText` consumed server-side with `Output.object` for structured results.
  - Input: the profile fields + liked/rejected titles + optional category `k`.
  - Output schema: array of 5 items `{ id, title, why, firstStep, cat, minutes, energy, body, social, cost }` where `cat` is one of the existing `Category` values so images map cleanly.
  - System prompt enforces: sober-safe, non-judgmental, adventurous, doable in the stated minutes, matched to body/energy, no alcohol references, no NA-beer style substitutes, never repeat rejected items.
- `src/routes/pick.tsx`: fetch AI suggestions with `useQuery` (via `useServerFn`) keyed on profile + category; render the first result in the existing photo-card layout with title/why; SHOW ME ANOTHER advances the local index and refetches when the batch runs out; SOMETHING DIFFERENT marks rejected and regenerates. Existing `rankedFor()` output is the fallback and the loading placeholder.
- Image mapping: reuse a `Category -> asset` map built from the current suggestion list, so AI-invented activities always render an appropriate photo.
- Gateway errors surfaced honestly in-place: 429 "too many right now, here's one from your list", 402 same fallback — never a blank screen. Urge-escalation links (trusted person, safe ride, exit) stay exactly as they are.
- No design, color, font, layout, or copy changes elsewhere.
