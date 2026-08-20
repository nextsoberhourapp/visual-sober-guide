# Add /founding-supporter page

## What you get

A single new mobile-friendly page at `/founding-supporter` with the exact copy you provided, a large primary button, and a small legal disclaimer at the bottom. Nothing else in the app changes.

## Implementation

1. Create `src/routes/founding-supporter.tsx`.
   - Use `createFileRoute("/founding-supporter")`.
   - Use the existing `Screen` and `TopBar` components from `@/components/visual.tsx` so the page matches the current app shell, colors, fonts, and logo.
   - Render the exact headline, body copy, goal, and call-to-action text as provided.
   - Add one large, full-width button labeled `BECOME A $10 FOUNDING SUPPORTER`.
   - The button is not wired to any payment flow; it can be a no-op button or simply disabled until payment is ready.
   - Add the small legal disclaimer at the bottom.
   - Add route-specific `head()` metadata (title, description, og:title, og:description) so the link is shareable.

2. Verify the route.
   - TanStack Router will auto-generate the route entry from the new file.
   - Build/typecheck will confirm the path string matches the generated route tree.

## What is NOT changing

- No other routes, components, styles, navigation, logo, colors, or app flow are touched.
- No new dependencies, pop-ups, pricing plans, or extra sections are added.
