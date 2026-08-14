# Plan: Sober Flex Image — Silhouette Style

## Goal
Replace only the image used by the "Sober Flex" card with a silhouette-style image of a man and a woman flexing confidently. Leave every other part of the app and design untouched.

## What will change
- `src/assets/flex.jpg` — regenerate as a silhouette-style image.

## What will not change
- Layout, colors, fonts, logo, buttons, navigation, card size/placement, app flow, features, AI, voice, subscription logic, and the "Sober Flex" title text.
- No source code files will be edited; the existing `flexImg` import in `src/routes/index.tsx` continues pointing to `src/assets/flex.jpg`.

## Image requirements
- One man and one woman, both flexing muscles.
- Shown as dark silhouettes or strong silhouette-style figures against a brighter, warm background.
- Confident, proud, strong, uplifting, sober-victory energy.
- Modern, adult, empowering, positive, clean, and visually clear.
- Not childish, silly, or overly dramatic.

## Steps
1. Generate the new silhouette image and save it to `src/assets/flex.jpg`, overwriting the previous version.
2. Verify the image renders correctly on the homepage "Sober Flex" card.
