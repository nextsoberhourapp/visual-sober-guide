# Replace Triggers and Faith & Quiet homepage images

Update only the two homepage photo cards for Triggers and Faith & Quiet. Leave every other file, layout, color, font, button, route, and feature untouched.

## What changes

1. **Triggers homepage card image**
   - File: `src/assets/home/triggers-home.jpg`
   - Direction: real, human, honest, thoughtful, modern; not too dark or bright.
   - Good subjects: person pausing in a temptation moment, outside a bar/party/store, or a reflective real-life moment.
   - Avoid: fog, empty scenery, vague abstract backgrounds.

2. **Faith & Quiet homepage card image**
   - File: `src/assets/home/faith-home.jpg`
   - Direction: calm, spiritual, reflective, softly lit, warm, peaceful.
   - Good subjects: candlelight, quiet prayer/reflection space, journal with tea, peaceful corner with warm light.
   - Avoid: flat generic room photos, dark gloomy images.

## What does not change

- `src/routes/index.tsx` and all other route/component files.
- Layout, spacing, card sizes, typography, colors, logo, navigation.
- Any labels, button text, or route targets.
- The separate `/triggers` and `/faith` page images (only the homepage cards are in scope).

## Source and licensing

Source free, properly licensed images from Pexels or Pixabay, or generate equivalent replacements if a matching photo is not available. Overwrite the existing files at the same paths so no import statements need to change.

## Verification

- Build the app and confirm no errors.
- Open the homepage preview and confirm only the Triggers and Faith & Quiet cards show new images.
- Confirm all other homepage cards, text, and navigation remain identical.
