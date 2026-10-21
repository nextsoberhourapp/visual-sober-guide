# Light / Dark / System follow-up (preview only)

## What changes
1. **Startup rule** (`src/lib/appearance.ts`):
   - A missing or unrecognized saved `nsh.appearance` runs the same migration rule again.
   - **Existing user:** any `nsh.*` key name other than `nsh.appearance`, checked by name only, never by value. These users get Dark.
   - **Fresh user:** no such key name, so they get System.
   - The same rule is exposed as a small pure function so it can be tested.
2. **Top-bar color (theme-color):**
   - Current values don't match the real backgrounds: dark is `#1a1f26` (real background `#0e141c`), light is `#f7f4ef` (real background `#f8f5ef`).
   - Set both to the real background colors.
   - The single `theme-color` tag in `__root.tsx` uses the shared dark value.
3. **Photo overlays** (`src/styles.css`): the photo rule also keeps the dark values for these tokens:

   ```text
   background, card, card-foreground, surface, surface-2, secondary,
   secondary-foreground, muted, border, input, ring, accent-foreground,
   primary-foreground
   ```

   It already keeps foreground, muted foreground, primary, calm, warm and accent.
4. **Contrast fixes in Light only**, measured:
   - Amber text on the light background measures 3.78:1. Darken `--warm` to `oklch(0.52 0.14 60)`: 5.25:1 on the background, 5.65:1 on cards.
   - Input borders measure 1.2:1. Change `--input` to a solid `oklch(0.58 0.02 250)`: 3.92:1 on the background, 4.21:1 on cards.
   - All other checked pairs already pass in both themes:
     - text: 15.3 to 17:1
     - faded text: 7.1 to 8.3:1
     - text on main buttons: 5.4 to 9.5:1
     - focus ring: 5.1 to 9.8:1
     - dark input border: 3.8:1
5. **Dark stays the default** in `:root`, so the app stays dark if the startup script fails.

## Tests (`src/__tests__/appearance.test.ts`)
- Migration:
  - fresh install gets System
  - any `nsh.*` key name gives Dark
  - an unrecognized saved value re-runs the rule
  - only `nsh.appearance` saved means fresh
- After Delete Everything (`wipe.ts` unchanged): with a fake reload, no `nsh.*` keys remain and the next launch gets System.
- Each top-bar hex color equals its theme's `--background`, converted with a built-in color helper (no new add-ons).
- Contrast for color pairs read from `styles.css` in both themes:
  - 4.5:1 for text and placeholders
  - 3:1 for focus rings and input borders
  - includes amber on light backgrounds

## Browser checks (under `/tmp`, not added to the project)
- **Network:** AI, Maps and billing requests are blocked or faked. No purchase buttons are pressed.
- **Top bar:** exactly one `theme-color` tag after 3 page changes, holding the right color.
- **No flash:** the main app code is held back, and the theme class must already be on the page before it runs.
- **Photo overlays:** every photo shade on every page is found automatically and checked one by one. Badges, chips and buttons inside it must keep the dark values.
- **Contrast backstop:** text is hidden, the brightest pixel behind each visible text element is sampled, and contrast is computed from it.
- **Logo and Google's Maps credit:** confirmed unchanged in styling.

## Files
`src/lib/appearance.ts`, `src/styles.css`, `src/routes/__root.tsx` (the top-bar color value only), `src/__tests__/appearance.test.ts`.

**Not touched:** `wipe.ts`, `plus.tsx`, Android and iPhone files, packages, AI, Maps, billing, voice, the database. Nothing is published.

## After the build
A manual check of System mode on a real Android phone is still needed.
