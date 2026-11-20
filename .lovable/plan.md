# Batch E — Picture fixes with existing photos only (PLAN)

Starting commit d9392cf. Preview only. No publishing, merging or new images. Android branch untouched. Rule: no picture is better than a wrong picture.

## 1. Alcohol and drug cue list (checked by eye on a contact sheet of all 88 photos)

| File | Cue | Where it appears |
|---|---|---|
| gameday.jpg | Confirmed: red party cups held by fans | Game Day, Game Plan, Triggers, Flex, Progress, Profile, Activities, AI "game" keyword |
| wedding.jpg | Confirmed: many wine and stemmed glasses on the table | Confidence / social events, Support |
| mocktails.jpg | Confirmed: three cocktail-style tall glasses, straw, garnish, dark bar-like counter | Drink Ideas fallback, Blueprint "My drink", Hour, Profile, Activities, Confidence "Order first", Game Plan, Saved Plans fallback, built-in drinks, AI "drink/cook" keyword |
| home/mocktails-home.jpg | NEW: green glass bottle among drinks, spritz-style glasses | Home "Drink ideas" tile |
| home/gameday-home.jpg | NEW: sports-bar patio, glasses on the table, TV screens | Home Game Day tile |
| workdinner.jpg | NEW: stemmed glasses on a restaurant table | Confidence / work dinner |
| rooftop.jpg | NEW (possible): lounge/rooftop bar setting, no glasses visible | Confidence |
| leave.jpg | NEW (possible): standing outside a lit bar entrance at night | I need to leave, Support |

No beer bottles, beer icons or drug paraphernalia found in any photo. All 17 drinks/*.jpg photos are plain tumblers in daylight with no cues.

## 2. Proposed swaps (existing photos only)

| Item | Screen | Current | Proposed |
|---|---|---|---|
| Order your signature drink | Game Plan | mocktails.jpg | drinks/sparkling-citrus.jpg (recommended: plain water, lemon + lime, matches "soda water, lime"). Alternative: drinks/mint-lime-soda.jpg (mint sprigs look a bit like a mojito). BOTH FLAGGED for your review |
| Berry spritz | built-in drink idea | mocktails.jpg | drinks/berry-basil-fizz.jpg (berries in sparkling water, plain tumbler) |
| Citrus fizz over ice | built-in drink idea | mocktails.jpg | drinks/sparkling-citrus.jpg |
| Ginger lime fizz | built-in drink idea | mocktails.jpg | Calm teal card (no ginger photo with lime; mint-lime-soda has no ginger) |
| Brew a pitcher of iced tea | Pick / Do | mocktails.jpg | drinks/iced-tea.jpg |
| Sparkling water with fruit | Pick / Do | mocktails.jpg | drinks/sparkling-citrus.jpg |
| Blend a fruit smoothie | Pick / Do | mocktails.jpg | Calm teal card |
| Make mocktails for everyone | Pick / Do | mocktails.jpg | Calm teal card (see flag below) |
| Cold, fizzy, fast | Hour | mocktails.jpg | drinks/sparkling-citrus.jpg |
| Keep water or soda in hand | Game Plan | mocktails.jpg | drinks/sparkling-citrus.jpg |
| Make team-color mocktails | Game Plan | mocktails.jpg | Calm teal card |
| Bring your own drinks and snacks | Game Plan | mocktails.jpg | Calm teal card |
| My drink | Blueprint | mocktails.jpg | drinks/sparkling-citrus.jpg |
| Order first | Confidence | mocktails.jpg | drinks/sparkling-citrus.jpg |
| Drink ideas tile | Profile, Activities | mocktails.jpg | drinks/sparkling-citrus.jpg |
| Drink menu fallback, custom "build your own" drink, Saved Plans drink fallback | Drink Ideas, Saved Plans | mocktails.jpg | Calm teal card |
| Hit a bucket at the range | Pick / Do | gym.jpg | golf.jpg (visually: bucket of range balls on turf — fits golf practice) + keyword "the range" |
| Look for three stars / Watch the sky for five | Pick / Do | outside.jpg (sunny path) | Calm teal card. faith/stars.jpg FLAGGED: it is almost solid black, stars barely visible |

## 3. Calm teal card (no existing photo truly fits)

NSH teal gradient + the activity's own icon, same size and text placement as photo cards.

- Restaurant (Game Plan answer)
- Mini golf (Pick / Do) — golf.jpg not used
- Wander a pet store (Animals) — animals.jpg not used
- Ginger lime fizz, smoothie, mocktails for everyone, team-color mocktails, bring your own drinks
- Look for three stars, Watch the sky
- Drink fallbacks listed above
- Every Game Plan card from AI (see section 4)
- Every AI idea with no real keyword match
- Remaining built-in mismatches from Batch D with no fitting photo: Start a film, Jazz record, Stand-up special, Make a beat, Learn one song, Playlist; Thrift store, Arcade, Escape room, Skating, Dessert, Karaoke, Movie with a friend, Board game, Live music, Go bowling; Cook something real, Cook a new dish, Cook with someone, Beginner class, Bake something simple; Shoot hoops, Pickleball, Swim (both), Hit the bag, Shadowbox, Dance, Pickup game; Ride your bike; Splash water, Warm shower, Tidy a surface, Feet up, Rearrange a shelf, Puzzle, Fix a thing, Learn words; Rain sounds; Hot cocoa; Trivia night, Walk and talk, Game night, Volunteer, Say one good thing; Sports bar and At home (Game Plan)

## 4. AI picture rule

Today:
- Pick / Do and Saved Plans: keyword match first; if none, the category photo (e.g. gym.jpg, bowling.jpg) or outside.jpg. Unrelated fallback.
- Game Plan AI cards: picture chosen by title length (title length mod 5 among gameday, mocktails, support, outside, bowling). Effectively random, and can show the red-cup or cocktail photo.
- The "drink" keyword group (drink, soda, juice, water, lemon, cook, bake, kitchen, recipe) returns mocktails.jpg.

Change:
- No keyword match → calm teal card with the category icon. No category fallback photo, no title-length choice.
- Game Plan AI cards use the same keyword rule.
- Remove gameday.jpg and mocktails.jpg from keyword results; those words fall through to the calm card ("soda/water/lemon/fizz" → sparkling-citrus.jpg; cook/bake/kitchen/recipe → calm card).
- Add keyword "the range" to golf. Remove "mini golf"/"minigolf" from golf (calm card).
- Faith priority and Saved Plans neutral notebook rule stay as they are.

## 5. Flagged for your review

1. Signature drink: sparkling-citrus (recommended) vs mint-lime-soda.
2. faith/stars.jpg too dark to read as stars — not used.
3. home/mocktails-home.jpg (green bottle) and home/gameday-home.jpg (sports-bar patio with glasses) on Home — not changed in this batch; replace with new photos?
4. workdinner.jpg, rooftop.jpg, leave.jpg — possible bar/glassware cues, not changed.
5. gameday.jpg stays as the Game Day header and on Triggers/Flex/Progress/Profile/Activities until a new photo exists (no cue-free stadium photo except gameday/stay-in-the-seats.jpg — should I use that one for those cards? Visually it is daytime fans in seats, no cups).
6. wedding.jpg stays until a new photo exists, or switch to the calm card now?

## 6. New photos needed (list only)

- support.jpg — person smiling on a phone call by a sunny window
- companion.jpg — daylit person calmly listening on their phone
- triggers.jpg / triggers-home.jpg — soft daylight sky or quiet path
- gameday.jpg / gameday-home.jpg — daytime stadium crowd, no cups or bar
- wedding.jpg — daylight reception table with water glasses and flowers, no stemware
- mocktails.jpg / mocktails-home.jpg — plain tumblers of fruit water on a bright counter, no bottles or straws
- workdinner.jpg — bright lunch table with water and coffee
- Music/film, kitchen cooking, baking, basketball, swimming, pickleball, dance, boxing, bike ride, bowling lanes, mini golf, pet store, smoothie, hot cocoa, night sky (bright enough to read), sports bar alternative (living room watch party with snacks, no drinks)

## 7. Preserved

All features, navigation, drink-trigger preferences, saved plans, favorites, timers, AI consent, Listen, billing unchanged. Only picture choice changes.

## Technical details — files that would change

- src/lib/activity-photo.ts — rule changes above; returns null when no match
- src/lib/activity-images.ts — Berry spritz, Citrus fizz, Ginger lime, range, other built-in images
- src/lib/library/shared.ts — iced tea, smoothie, sparkling, mocktails-for-everyone, mini golf, stars, sky, other mismatches
- src/lib/library/game-plan.ts — image type allows "calm" and "sparkling"
- src/routes/game-plan.tsx — signature drink, Restaurant, AI cards without title-length choice
- src/routes/hour.tsx, blueprint.tsx, confidence.tsx, profile.tsx, activities.tsx, animals.tsx — swaps above
- src/lib/drinks.ts, src/routes/mocktails.tsx, src/routes/plans.tsx, src/lib/saved-plans.ts, src/routes/pick.tsx — calm card when no image
- src/components/visual.tsx — calm teal card used by PhotoCard/ImageRow/hero when the image is empty
- src/__tests__/batch-e-pictures.test.ts — no mocktails/gameday/wedding photo for any swapped item; AI no-match gives calm card; title length never decides the picture; "the range" → golf, "mini golf" → calm card
