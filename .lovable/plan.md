# Add Founding Supporter link to /support

## What you get

A single, visible entry point on the existing `/support` page that opens the `/founding-supporter` page. Nothing else in the app changes.

## Implementation

1. Edit `src/routes/support.tsx`.
   - Add a `Link` to `/founding-supporter` near the bottom of the page, after the main action buttons and before the closing `</Screen>`.
   - Use the existing `LinkButton` or `ActionButton` component from `@/components/visual` so the link matches the current colors, fonts, and button style.
   - Label it clearly, e.g. "Become a Founding Supporter" or "$10 Founding Supporter".
   - Keep it one line of text; no extra sections, pricing details, or pop-ups.

2. Verify the route.
   - TanStack Router already knows `/founding-supporter` from the existing route file.
   - Build/typecheck will confirm the link target is valid.
   - Open `/support` in the preview and confirm the new link navigates to `/founding-supporter`.

## What is NOT changing

- No other routes, components, styles, navigation, logo, colors, or app flow are touched.
- The `/founding-supporter` page itself is not modified.
- No new dependencies, pop-ups, pricing plans, or extra sections are added.
