Match card images to their labels

Only the picture on mismatched cards changes. Layout, colors, fonts, logo, buttons, navigation, flow, and features all stay exactly as they are. No new cards, text, or sections.

## New images to create

Same warm, real, adult photo style but not to dark or not to light already used across the app:

- Wedding — outdoor reception table setting / celebration
- Work dinner — small group at a restaurant table, business-casual
- Ride home — car interior / rideshare pickup at night
- Exit line — person texting on a phone, stepping aside
- Rooftop evening (no bar) — sunset rooftop hangout
- Boredom / restless evening — person on a couch, restless, evening light
- Loneliness — one person alone by a window, honest and warm
- Celebration — friends toasting with alcohol-free drinks
- Walk it off — person walking a sidewalk at night
- Coffee tasting — coffee bar pour, two cups

## Cards that get the corrected image

Blueprint

- My exit line → exit-line photo (was the hiking collage)
- My ride → ride photo (was the blueprint cover)
- Work dinner → work dinner photo (was the hiking collage)
- Wedding → wedding photo (was the support photo)

Confidence / Dating

- Exit line → exit-line photo
- Rooftop, no bar → rooftop photo
- Coffee tasting → coffee photo (was the drinks photo)
- Sunset walk → outdoors photo already in the app

Triggers

- Lonely → loneliness photo
- Celebrating → celebration photo
- Boredom → boredom photo
- End of day → outdoors evening photo (currently repeats the Stress image)

Support

- Rideshare → ride photo (was the "leave" photo)

Leave

- Walk it off → walking photo (was the profile portrait)

Hour

- Step outside → outdoors photo (was the hiking collage)

Game Day / Game Plan and Animals cards were checked; their images already match their labels and are left alone.

## Verification

Open each affected screen on a phone viewport and confirm every card picture reads as its title, the pages still look consistent, and no layout or label changed.

## Technical notes

- New JPGs under `src/assets/`; existing files are not overwritten except where a card already owns a dedicated asset.
- Edits are limited to image imports and `image=` / `image:` props in `blueprint.tsx`, `confidence.tsx`, `triggers.tsx`, `support.tsx`, `leave.tsx`, `hour.tsx`.