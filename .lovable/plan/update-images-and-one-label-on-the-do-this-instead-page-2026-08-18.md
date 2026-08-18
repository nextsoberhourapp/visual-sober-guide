# Update images and one label on the "Do this instead" page

Make only the visual changes requested on `/activities`. Leave layout, colors, fonts, logo, buttons, navigation, features, and app flow untouched.

## Changes

1. **Top "Fill the hour" hero image**
   - Replace `src/assets/activities.jpg` with a warmer, brighter image.
   - Style: modern, real, inviting, adult, hopeful, calm. Avoid too dark/too bright/childish/overly staged.

2. **Create tile image**
   - Replace `src/assets/art.jpg` with a clearer, better-lit creative activity image.

3. **Social tile image**
   - Replace `src/assets/bowling.jpg` with a warmer, better-lit social image.

4. **Quiet tile image**
   - Replace `src/assets/faith.jpg` while keeping the same quiet/candlelit style, adding more soft candlelight and warm lighting.

5. **Label change**
   - In `src/routes/activities.tsx`, change the tile title from `"People"` to `"SOCIAL"`.

## Technical notes

- Generate four new JPG images and overwrite the existing files at the same paths.
- Update only the one `title` prop on the existing `PhotoCard` in `src/routes/activities.tsx`.
- No other files, routes, components, or design tokens change.
- After changes, verify the `/activities` route renders the new images and the "SOCIAL" label.
