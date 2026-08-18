# One planning option: My Tempting Hour Blueprint

## What changes

On the home screen's "More options" list, only **My tempting hour blueprint** stays. The two extra cards — Plan my evening and Plan my sober day — are removed from that list. Nothing else on the home screen moves.

Their planning ability isn't lost: it moves inside the Blueprint screen as a time-window choice.

## Inside My Tempting Hour Blueprint

At the top of the existing Blueprint screen (same look, same cards below), add one simple row of four choices:

- Next few hours
- Tonight
- Tomorrow
- Custom time

Tapping one builds a plan for that window using what the app already knows about you: profile, triggers, interests, activity preferences, body/energy, food and drink preferences, support people and safe-ride options, plus nearby places only if location was already approved.

The plan appears right below the picker on the same screen as a short visual set of cards (something to do, something to drink, who to text, how to get home) using the existing card styles. "Custom time" opens a small inline picker for hours from now.

The existing Blueprint content — Your four choices, Coming up, Save my blueprint — stays exactly as it is.

## Not touched

Activities, Near Me, Safe Ride, My People, design, colors, navigation, subscription logic, and every other screen.

## Technical notes

- `src/routes/index.tsx`: delete the two `ListCard` entries for "Plan my evening" and "Plan my sober day" in the Support & activity MoreOptions block.
- `src/routes/blueprint.tsx`: add a `window` state (`hours` | `tonight` | `tomorrow` | `custom`) with chips styled like the time chips on `/activities`; render results with existing `PhotoCard`/`ListCard`/`LoadingMessage` components.
- Plan content comes from `generateAdventures` in `src/lib/adventures.functions.ts` (already profile-aware) combined with local data: `rankedFor` from `src/lib/profile.ts`, drink ideas from `src/lib/drinks.ts`, contacts from profile storage, and existing ride links. Nearby places only when location permission was already granted.
- No new route, no new table, no design-system changes.
