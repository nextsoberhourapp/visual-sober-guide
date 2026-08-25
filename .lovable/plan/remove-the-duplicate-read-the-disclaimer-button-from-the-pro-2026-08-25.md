Remove the duplicate "Read the disclaimer" button from the `/profile` page.

The "Your privacy" section currently shows a `DisclaimerButton` labeled "Read the disclaimer" at the top, then renders the full `MedicalDisclaimer` block further down the page. This feels repetitive on the profile page.

Plan:
1. In `src/routes/profile.tsx`, remove the `<DisclaimerButton />` rendered inside the "Your privacy" section (lines 354–356).
2. Keep the full `MedicalDisclaimer` component at the bottom of the privacy section, so the medical disclaimer content remains visible and accessible.
3. Verify the page still compiles and the remaining disclaimer displays correctly.
