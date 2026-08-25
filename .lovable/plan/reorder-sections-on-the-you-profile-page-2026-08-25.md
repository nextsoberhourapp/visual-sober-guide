# Reorder sections on the You/Profile page

## What changes

Only the vertical order of the bottom half of `/profile` (You page). No design, wording, colors, fonts, functions, or navigation changes.

### Current order after Settings

1. Your privacy (section title + DisclaimerButton)
2. Everything you type stays on this phone
3. What we do with your info
4. Delete everything on this device
5. Go Plus
6. Support Next Sober Hour
7. Medical Disclaimer
8. Footer links

### Target order

1. Go Plus
2. Support Next Sober Hour
3. Your privacy (section title + DisclaimerButton)
4. Everything you type stays on this phone
5. What we do with your info
6. Medical Disclaimer
7. Delete everything on this device — very bottom
8. Footer links

## Implementation

In `src/routes/profile.tsx`:

1. Move the existing `Go Plus` `<LinkButton>` block (currently around line 379) to immediately after the Settings section.
2. Move the existing `Support Next Sober Hour` `<LinkButton>` block (currently around line 385) to immediately after `Go Plus`.
3. Keep the `Your privacy` section title and `DisclaimerButton` where they are logically — as the header of the privacy block — but move the entire privacy block so it follows `Support Next Sober Hour`.
4. Move the `MedicalDisclaimer` component (currently around line 391) so it sits between `What we do with your info` and `Delete everything on this device`.
5. Move the `Delete everything on this device` button (currently around line 360) to the very bottom of the privacy block, just above the footer.

No props, text, classes, icons, or click handlers are modified. The `confirmWipe` state and `wipeEverything()` call remain attached to the delete button.

## Verification

- Run build/typecheck.
- Open `/profile` and confirm vertical order: Go Plus → Support Next Sober Hour → Your privacy/DisclaimerButton → Everything you type stays on this phone → What we do with your info → Medical Disclaimer → Delete everything on this device → footer links.
- Confirm the delete button still requires two taps and still wipes data.
- Confirm the Support Next Sober Hour button still navigates to `/founding-supporter`.

## What is NOT changing

- Any other route, component, function, or server logic.
- Colors, spacing, fonts, button sizes, wording, icons, or behavior.
- The `/founding-supporter` page, Stripe link, or subscription flow.
