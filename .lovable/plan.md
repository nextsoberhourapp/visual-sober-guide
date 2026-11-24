# Add the gardening photo to "Tend your plants"

## The photo
- Two people smiling while watering and trimming a houseplant. There are no words, logos or alcohol.
- I'll resize it evenly to 1024×768 JPG. It is already the same 4:3 shape, so nothing gets trimmed.
- Note: the card is a solo idea and the photo shows two people. Say if that matters to you.

## Changes
1. Upload the photo as `src/assets/activities/tend-plants.jpg.asset.json`.
2. `src/lib/library/shared.ts`: on "Tend your plants" (`o-garden`) only, swap the current outdoor photo for this one.
3. Tests: add one test checking the photo is used only by this card, and update the saved list of built-in photos for this one card.

## Not changed
The plant and garden word rules that pick photos for AI ideas stay the same. The outdoor photo stays on every other card. All wording, the order of ideas, saved plans, favorites, settings and subscriptions stay the same.

## Check
Run the full tests and type check. Take screenshots of the big card and the small picture on a phone and a website screen, in Light and Dark mode. Preview only.
