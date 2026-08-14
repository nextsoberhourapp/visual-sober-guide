# Homepage flow rebuilt to match the original app order

Reorder the visual homepage so it follows the same topic flow as your original Next Sober Hour screens, while keeping the current photo-card look and the images already in the app. No new photos are generated; existing images are reassigned so each one matches its topic.

## New homepage order (top to bottom)

1. **Emergency strip** — small icon row: Uber, Lyft, Safe person, 988 (calls/links out, same as original top bar)
2. **RIGHT NOW** — hero photo card "I want to drink right now" with HELP ME STAY SOBER and the 15 / 30 / 60 buttons
3. **Before I go in / I need to leave** — two image cards, plus "More options" and "Remind me later"
4. **Different by design** — short collapsed "What makes Next Sober Hour different?" block
5. **Scenarios for right now** — image cards: Game day, Triggers, Faith & quiet, Drink ideas (plus Dating, Animal lovers, Sober flex under More options)
6. **AI companion** — "Talk me through this moment" image card
7. **Stay with me** — Start voice guide card
8. **Prepare ahead** — My Tempting Hour Blueprint image card
9. **My sober activity** — "Not craving, just restless?" → Find me something to do
10. **Plan my evening / Plan my sober day / View my progress** — three image cards
11. **My profile / Dating, intimacy & confidence** — two cards
12. **Your story** — Sober Flex, Share my story, Real sober stories
13. **Find an AA meeting / Start free 7-day trial**
14. **Medical disclaimer** block at the very bottom

## Image assignments (existing files, matched to topic)

- Right now hero: `home/hero-home.jpg`
- Stay sober: `home/stay-home.jpg` · Leave: `home/leave-home.jpg` · Handle it myself: `home/myself-home.jpg`
- Game day: `home/gameday-home.jpg` · Triggers: `home/triggers-home.jpg` · Faith: `home/faith-home.jpg` · Drinks: `home/mocktails-home.jpg`
- Companion: `companion.jpg` · Blueprint: `blueprint.jpg` · Activities: `home/activities-home.jpg`
- Progress / plan cards: `home/progress-home.jpg`, `outside.jpg`, `gym.jpg`
- Profile: `myself.jpg` · Dating: `dating.jpg` · Sober flex: `flex.jpg` · Stories: `home/story-home.jpg`
- AA meeting / trial: `support.jpg`, `art.jpg`

If any card ends up with an image that doesn't read as its topic, I'll flag it and we can regenerate just that one afterward.

## Technical notes

- Only `src/routes/index.tsx` is rewritten; existing components (`PhotoCard`, `IconTile`, `MoreOptions`, `SectionTitle`) are reused.
- All targets are existing routes: `/hour`, `/leave`, `/myself`, `/gameday`, `/triggers`, `/faith`, `/mocktails`, `/companion`, `/blueprint`, `/pick`, `/progress`, `/profile`, `/confidence`, `/flex`, `/stories`, `/plus`, `/support`, `/guide`.
- The emergency strip uses `tel:`/deep links plus the existing `/support` screen; no backend changes.
- No changes to colors, fonts, components used elsewhere, or any other route.
