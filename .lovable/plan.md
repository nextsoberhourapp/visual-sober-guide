# Add the Next Sober Hour logo to every page

## What you get

The circular "Next Sober Hour" mark appears on every screen, sitting in the existing top row next to the back arrow — small, quiet, and not adding a new bar or extra height.

## Where it shows

- Every inner screen (Support, Activities, Faith, Mocktails, Hour, Profile, etc.) — the mark sits between the back arrow and the screen title in the existing TopBar.
- Home and other screens without a back arrow — the mark shows on its own at the same spot, so the branding is consistent.

## Getting the logo

The logo is cropped from the screenshot you uploaded and cleaned up:

1. Crop the circular mark out of the screenshot.
2. Run it through an image cleanup pass to sharpen the edges and give it a transparent background so it sits well on the dark theme.
3. Save it as a project asset (`src/assets/logo.png`) plus a square `public/favicon.png` so the browser tab and installed app icon match.

Because the source is a compressed phone screenshot, the crop is small. It will look clean at the 28-32px size used in the header. If you later upload the original logo file, swapping it in is a one-line change.

## Technical notes

- Crop with ImageMagick from `/mnt/user-uploads/`, then background-remove/sharpen via image edit; write `src/assets/logo.png`.
- Add an `AppLogo` component in `src/components/visual.tsx` (image + accessible alt, fixed size).
- Render it inside `TopBar` in `src/components/visual.tsx` so all routes using TopBar get it automatically.
- Add the same mark to the home screen's top row in `src/routes/index.tsx` (which has no TopBar).
- Add `public/favicon.png` and point `src/routes/__root.tsx` `head().links` at it, removing the default `favicon.ico`.
- No layout, spacing, or logic changes beyond adding the mark.
