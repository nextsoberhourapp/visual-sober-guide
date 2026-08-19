# Add breathing cue to the urge-surfing activity card

## What we’ll do
Make the "Surf the craving wave" card instantly read as a breathing exercise by adding a breathing icon and a small animated visual cue, so users don’t mistake it for actual surfing.

## Why
The title is now fun and catchy, but the word "surf" can still suggest physical movement. A clear visual cue on the card reinforces that the activity is about slow breathing through an urge.

## Changes
1. **Detect the urge-surfing card** — match by title/id in the card renderer so the cue only appears on this activity.
2. **Add a breathing icon** — use a Lucide icon that reads as breath/air (e.g., `Wind`) and place it as a small badge on the card image.
3. **Add a subtle visual cue** — a gentle pulse/ring animation near the badge or title to suggest calm breathing.
4. **Keep the caption clear** — ensure the existing caption already says "slow breaths until the urge peaks and passes."
5. **Scope only to the activity card** — no global design changes, no other routes touched.

## Verification
- Open `/pick` and navigate to the "Surf the craving wave" card.
- Confirm the breathing icon and pulse cue appear on that card only.
- Confirm other activity cards remain unchanged.
