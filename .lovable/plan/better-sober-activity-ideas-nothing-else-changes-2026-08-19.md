# Better sober activity ideas — nothing else changes

Only the ideas the app suggests get better. Pages, layout, colors, fonts, logo, images, navigation, buttons, flow, AI/voice systems, profiles, maps, subscriptions and safety features stay exactly as they are. The pick screen keeps showing one idea at a time with TRY THIS and SHOW ME ANOTHER.

## What gets better

1. **Much wider variety from the AI.** The idea generator is currently told every idea must start within 60 seconds from home, which is why suggestions feel small and samey. It will instead be told to draw from real adult interests across five lanes:
   - Low energy: movies, gaming, jazz/gothic music, podcasts, cooking, art, museums, photography, writing, comedy
   - Creative: painting, pottery, filmmaking, acting/improv, dance, music production, karaoke, poetry, fashion, crafts
   - Social: bowling, skating, arcades, escape rooms, trivia, comedy shows, live music, classes, games, community events
   - Active: walking, running, hiking, swimming, cycling, basketball, tennis, pickleball, gym, boxing, yoga, climbing
   - Adventure: go-karts, horseback riding, kayaking, paddleboarding, zip lining, indoor skydiving, skiing, snowboarding, adventure parks

2. **No more filler.** Explicit ban on childish or busywork ideas ("find three pine cones", "count your steps", worksheet-style coping tasks). Each idea has to pass a "that actually sounds fun" bar.

3. **Big adventures show up as "plan this".** When an activity can't fit the chosen time, it still appears occasionally, clearly framed as something to book or plan soon, with the first step being the booking/checking action. Right-now ideas still fit the time exactly.

4. **Stronger personalization.** The idea prompt already receives mood, energy, body, time, budget, social preference, mobility, triggers, interests and past likes/dislikes; it will be told to actually build ideas around interests and past likes and to hard-avoid trigger settings and alcohol-centered venues. With an empty profile it must return a deliberately broad mix instead of defaulting to quiet indoor ideas.

5. **Better built-in fallback list.** The small offline list used when AI is unavailable or slow gets expanded with the same range of real activities, each mapped to the existing categories, time, energy and cost fields, and to the existing photo matcher so pictures still match the action.

6. **Local places unchanged but honest.** The existing Maps-backed nearby feature is untouched. The AI is told never to invent businesses, events, prices, hours, addresses or phone numbers — anything real and local comes only from the existing places lookup.

## Technical notes

- `src/lib/adventures.functions.ts`: rewrite only the system/prompt text (interest lanes, anti-filler rules, plan-ahead allowance, personalization emphasis, no-invented-places rule). Response schema gains an optional `planAhead` boolean so plan-later ideas can be labeled; the faith/scripture path, streaming, error handling, categories and caching stay as they are.
- `src/lib/activity-images.ts`: extend the static suggestion list with more entries reusing existing assets and the keyword photo matcher; no new asset files.
- Card display components already render title, why line and first step — the "plan this" label reuses the existing caption/chip styling, no new components.
- Verify: pick, moment, blueprint, animals, gameday, nearby, faith and profile screens still load on a phone viewport with no console errors, voice Listen button still works, and Maps nearby still returns places.
