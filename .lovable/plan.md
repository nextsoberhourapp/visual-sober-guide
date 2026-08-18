# Verify the Beta Tester Invite Flow on a Phone

Goal: create a test tester, open its invite link on a phone-sized screen, and confirm START TESTING gives full tester access.

## What will be checked

1. **Create a test tester**
   - Add one tester labeled "Test Tester" so a real invite code exists.
   - Capture the generated `/beta?code=NSH-...` link.

2. **Open the invite link on a phone viewport**
   - Load the link in a 390x844 mobile browser.
   - Confirm the page shows the logo, "NEXT SOBER HOUR BETA TEST", the BETA TESTER badge, "You have full tester access." and the START TESTING button.

3. **Tap START TESTING**
   - Confirm it lands on the home screen with no errors.
   - Confirm the beta marker persists after a reload (tester status survives navigation).
   - Spot-check that the main sections open: Do, Support, Spiritual, Blueprint, Plus.

4. **Check revocation still works**
   - Turn the tester off, reload, and confirm access is revoked.
   - Turn it back on so the link is usable for real testers.

5. **Report**
   - Screenshots of the beta screen and unlocked home screen.
   - The working invite link, ready to text.

## Note on "unlocks everything"

The app currently has no enforced paywall — Plus is informational and every feature is already reachable. So the check confirms the tester marker is set and persists, and that all sections open; it will not show a lock disappearing, because there is no lock yet.

## Technical notes

- Owner password (`ADMIN_PASSWORD`) is stored as a secret and not readable, so the test tester row will be created directly in the backend `beta_testers` table rather than by typing the password into `/admin`. The `/admin` password gate will be verified as rendering correctly only.
- Verification runs against the local dev server on a mobile viewport via Playwright.
- The app is not published yet, so the invite link will be validated on the dev/preview origin. Publishing is still required before texting the link to outside testers.

## Out of scope

No changes to the beta feature, admin UI, tester logic, design, or subscription flow.
