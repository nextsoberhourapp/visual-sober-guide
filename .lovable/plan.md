# Built-in wording audit results and proposed fixes

The audit was read-only. No edits, builds or publishes were made. Storage keys, AI, Maps, billing and privacy were not touched.

## A) Word hits in built-in idea text

| ID | Title | Text with the match | Word | Verdict |
|---|---|---|---|---|
| seat-stay | Stay in your seat till the quarter ends | "15 min · the bar line is the trap" | bar | CHANGE: "15 min · eyes on the game" |
| photo-walk | Photo walk, ten shots | title | shots | CHANGE: title "Photo walk, ten photos" |
| ride-wave | Surf the craving wave | "slow breaths until the urge peaks and passes" | craving, urge | CHANGE: title "Ride the wave", caption "20 min · slow breaths until the feeling peaks and passes". Timer titles are logged on the server, so they should not reveal recovery |
| ginger-mule | Ginger lime fizz | "3 min · copper mug optional" | mule (ID only) | KEEP: the ID is never shown. The caption is fine |
| gp-mocktail-round | Make team-color mocktails | ID only | round | KEEP: the ID is never shown, and "mocktail" is allowed in drink ideas |
| gp-own-cooler | Bring your own drinks and snacks | ID only | cooler | KEEP: the ID is never shown |
| gp-order | Order your signature drink | steps: soda water, lime | none (bar-ordering feel) | CHANGE (optional): title "Order a soda and lime" |

No hits for: shot (other than photo-walk), last call, happy hour, buzz, hangover, tipsy, booze, beer, wine, liquor, vodka, bet, prop, odds, wager, casino, stake, sober, sobriety, relapse, recovery, addict. "I don't drink" (Dating & Confidence) is kept as instructed.

Hits outside idea cards (for information; no change proposed in this pass):
- The Game Plan place option "Sports bar" and the "Everyone is" drinking answer are answer choices, not ideas. KEEP.
- The mocktail recipes "Cucumber mint cooler" and "alcohol-free ginger beer" are in the drink category. KEEP.
- Page titles say "Sober" (Game Day, Pick, Animals, Confidence, Game Plan). These are page names, not ideas or timer titles. KEEP.
- The fallback cards shown when the AI fails ("Stairs and sky", "Change the room", "Bike it off", "Photo walk") use the words craving, urge and shots in their "why" lines. They are not built-in library ideas, so they are flagged here only. CHANGE later if you want.
- Confidence section heading "Sober date ideas" is a heading, not a card title. Optional: "Ideas for going out".

## B) Approved changes: all confirmed in the code
- ginger-mule title is "Ginger lime fizz": yes
- live-music caption is "60 min · music is the main event", with no bar: yes
- The rooftop tile is "Rooftop view": yes
- gp-props, an-bath-groom and an-treat-bake are on the retired list: yes
- an-brush-gentle: "Use a soft brush and stop if they move away": yes
- an-treat-hunt: "Use their regular treats": yes
- an-new-walk is marked dog only: yes
- No Dating & Confidence card title contains "date": yes. Only the section heading above uses it

## C) Place-first button labels
- FIND A VIEW NEAR ME: on Pick and Moment, for scenic drive or view ideas (sunset-drive, sunrise-drive, o-scenic-spot)
- FIND A PLACE NEAR ME: on Pick and Moment for other place-first ideas, and on the new Confidence deck
- FIND ONE NEAR ME: Animals only (the farm or volunteer button)

The different labels are deliberate. Each matches the hint that appears above its button ("Tap FIND ... NEAR ME below"). Each label is consistent within its own screen, so no change is needed.

## Proposed fixes (only after you approve)
1. Change the wording of seat-stay, photo-walk and ride-wave as shown in table A. The IDs stay the same.
2. Optional: retitle gp-order, and rename the "Sober date ideas" heading.
3. Add a test that fails if any built-in title or caption contains a banned word, checked as whole words.
4. Preview only, nothing published.
