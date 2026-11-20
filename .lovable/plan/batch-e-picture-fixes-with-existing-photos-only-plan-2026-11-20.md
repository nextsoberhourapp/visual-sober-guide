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

## 2. Final photo for every swapped card, by screen

Rule: no photo appears twice on one screen. Checked against every other photo already on each screen.

Visual check of your two Home picks:
- drinks/berry-basil-fizz.jpg — berries and basil in sparkling water, plain tumbler, bright daylight. No cue. Approved.
- gameday/stay-in-the-seats.jpg — daytime stadium, fans in caps and hoodies, hands empty, no cups or bottles. No cue. Approved.

| Screen | Card | Current | Final |
|---|---|---|---|
| Home | Drink ideas tile | home/mocktails-home.jpg | drinks/berry-basil-fizz.jpg |
| Home | Game day tile | home/gameday-home.jpg | gameday/stay-in-the-seats.jpg |
| Game Day | Page header | gameday.jpg | Calm teal card (stay-in-the-seats is already a card here) |
| Game Plan | Order your signature drink | mocktails.jpg | drinks/sparkling-citrus.jpg |
| Game Plan | Keep water or soda in hand | mocktails.jpg | drinks/mint-lime-soda.jpg (soda with lime; avoids repeating sparkling-citrus) |
| Game Plan | Restaurant answer | mocktails.jpg | Calm teal card |
| Game Plan | Make team-color mocktails | mocktails.jpg | Calm teal card |
| Game Plan | Bring your own drinks and snacks | mocktails.jpg | Calm teal card |
| Game Plan | AI cards | title-length rotation | Keyword match or calm teal card (section 4) |
| Hour | Cold, fizzy, fast | mocktails.jpg | drinks/sparkling-citrus.jpg |
| Blueprint | My drink | mocktails.jpg | drinks/sparkling-citrus.jpg |
| Confidence | Order first | mocktails.jpg | drinks/sparkling-citrus.jpg |
| Profile | Drink ideas | mocktails.jpg | drinks/sparkling-citrus.jpg |
| Profile | Game day | gameday.jpg | gameday/stay-in-the-seats.jpg |
| Activities | Drink ideas | mocktails.jpg | drinks/sparkling-citrus.jpg |
| Activities | Game day | gameday.jpg | gameday/stay-in-the-seats.jpg |
| Triggers | Crowd | gameday.jpg | gameday/stay-in-the-seats.jpg |
| Flex | Game night | gameday.jpg | gameday/stay-in-the-seats.jpg |
| Progress | Game night | gameday.jpg | gameday/stay-in-the-seats.jpg |
| Pick / Do | Berry spritz | mocktails.jpg | drinks/berry-basil-fizz.jpg |
| Pick / Do | Citrus fizz over ice | mocktails.jpg | drinks/sparkling-citrus.jpg |
| Pick / Do | Brew a pitcher of iced tea | mocktails.jpg | drinks/iced-tea.jpg |
| Pick / Do | Sparkling water with fruit | mocktails.jpg | Calm teal card (sparkling-citrus already used on this screen) |
| Pick / Do | Ginger lime fizz, smoothie, mocktails for everyone | mocktails.jpg | Calm teal card |
| Pick / Do | Hit a bucket at the range | gym.jpg | golf.jpg (bucket of range balls on turf) + keyword "the range" |
| Pick / Do | Look for three stars, Watch the sky for five | outside.jpg | Calm teal card (faith/stars.jpg not used) |
| Drink Ideas / Saved Plans | Drink fallback, custom "build your own" drink | mocktails.jpg | Calm teal card |
| Everywhere | wedding.jpg | — | Calm teal card. Note: source check shows wedding.jpg is not currently shown on any screen (no code uses it), so nothing changes; the file stays unused |

## 3. Calm teal card (no existing photo truly fits)

NSH teal gradient + the activity's own icon, same size and text placement as photo cards.

- Restaurant (Game Plan answer)
- Mini golf (Pick / Do) — golf.jpg not used
- Wander a pet store (Animals) — animals.jpg not used
- Ginger lime fizz, smoothie, mocktails for everyone, team-color mocktails, bring your own drinks
- Look for three stars, Watch the sky
- Game Day page header
- Sparkling water with fruit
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
- Remove gameday.jpg and mocktails.jpg from all keyword results. Game words (game, stadium, tailgate, team...) → calm teal card.
- Only clear drink words match a drink photo: soda, sparkling, fizz → sparkling-citrus.jpg; lemonade → lemonade.jpg; iced tea → iced-tea.jpg. "water", "juice", "lemon", "drink", cook/bake/kitchen/recipe → calm teal card. Example: "Splash cold water on your face" → calm teal card.
- Add keyword "the range" to golf. Remove "mini golf"/"minigolf" from golf (calm card).
- Faith priority and Saved Plans neutral notebook rule stay as they are.

## 5. Flagged / decided

All six earlier flags are decided (above). Remaining notes for you:
- wedding.jpg is not used anywhere today, so the earlier Batch D note was wrong about where it appears.
- workdinner.jpg, rooftop.jpg, leave.jpg: no change this batch, kept on the new-photo list.

## 6. New photos needed (list only)

- support.jpg — person smiling on a phone call by a sunny window
- companion.jpg — daylit person calmly listening on their phone
- triggers.jpg / triggers-home.jpg — soft daylight sky or quiet path
- Game Day header — daytime stadium crowd, no cups (different from stay-in-the-seats)
- rooftop.jpg — bright daytime rooftop with coffee, no lounge-bar look
- leave.jpg — person walking out a bright door to the street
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
- src/routes/index.tsx, gameday.tsx, triggers.tsx, flex.tsx, progress.tsx — Home tiles, Game Day header, stay-in-the-seats swaps
- src/routes/hour.tsx, blueprint.tsx, confidence.tsx, profile.tsx, activities.tsx, animals.tsx — swaps above
- src/lib/drinks.ts, src/routes/mocktails.tsx, src/routes/plans.tsx, src/lib/saved-plans.ts, src/routes/pick.tsx — calm card when no image
- src/components/visual.tsx — calm teal card used by PhotoCard/ImageRow/hero when the image is empty
- src/__tests__/batch-e-pictures.test.ts — no mocktails/gameday/wedding photo for any swapped item; AI no-match gives calm card; title length never decides the picture; "the range" → golf, "mini golf" → calm card; "Splash cold water on your face" → calm card; no screen shows the same photo twice (checked per screen file and per Pick deck)
