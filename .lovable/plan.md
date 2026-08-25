# Move Founding Supporter button from Support to Profile

## What changes

Move the existing "Become a $10 Founding Supporter" button from `/support` to the bottom of `/profile` (You page), relabeling it "Support Next Sober Hour". Nothing else changes.

## Implementation

1. Remove the button from `src/routes/support.tsx`.
   - Delete lines 273–275 (the `<LinkButton to="/founding-supporter" tone="calm" icon={Users}>` block).
   - The remaining Support page buttons and layout stay exactly the same.

2. Add the button to `src/routes/profile.tsx`.
   - Insert a new `<LinkButton to="/founding-supporter" tone="calm" icon={Users}>` below the existing "Go Plus" button (around line 380).
   - Label: "Support Next Sober Hour".
   - Keep the same styling, icon, and target route as the original button.
   - `Users` is already imported in `profile.tsx`.

3. Verify.
   - Run build/typecheck.
   - Open `/profile` in the preview and confirm the new "Support Next Sober Hour" button navigates to `/founding-supporter`.
   - Open `/support` and confirm the Founding Supporter button is gone.

## What is NOT changing

- The `/founding-supporter` page itself, its copy, and its Stripe payment link remain unchanged.
- No colors, fonts, layout, navigation, features, or other support tools are modified.
- No other routes, components, or assets are touched.
