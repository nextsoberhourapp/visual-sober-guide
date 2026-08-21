# Remove repetitive "Remind me later" buttons

## Goal
Eliminate duplicate "Remind me later" entry points so the reminder feature has one clear home in the app.

## Changes

1. **Remove the button on `/hour`**
   - Delete the `LinkButton` with `to="/profile"` and `Remind me later` label.
   - Convert the remaining two-button grid (`Voice support` + `Remind me later`) into a single full-width `Voice support` button, or stack `New adventure` and `Voice support` vertically.

2. **Remove the card on the homepage**
   - Delete the `ListCard` titled `Remind me later` under the "Before I go in / I need to leave" `MoreOptions` section.
   - Keep the adjacent "I can handle this" list card.

3. **Keep the profile setting row**
   - Leave the `Remind me later` row in `src/routes/profile.tsx` unchanged, so users can still set a reminder time.

## Files touched
- `src/routes/hour.tsx`
- `src/routes/index.tsx`

## What is not touched
- Profile settings, notification logic, routes, navigation, colors, fonts, or any other feature.
