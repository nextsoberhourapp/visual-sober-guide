# Get the Beta Tester Invite Link Ready to Text Today

Goal: Make the existing private-beta invite link publicly shareable so you can text it to testers today.

## Current state

- The beta-tester infrastructure is already built: `/admin` (owner tools) and `/beta?code=...` (tester landing) exist.
- The app is **not published** yet, so the preview URL requires a Lovable login. Testers cannot use it until the app has a public URL.
- Publish visibility is set to `public`, so the published link will work for anyone you share it with.

## Plan

1. **Publish the app**
   - Run a security scan first (required before publishing).
   - Publish the project to make it live at a public `.lovable.app` URL.
   - Confirm the published URL.

2. **Verify beta owner secrets**
   - Confirm `ADMIN_PASSWORD` and `SESSION_SECRET` env secrets are set (required for `/admin` to work).
   - If either is missing, generate/set them before using `/admin`.

3. **Generate the tester invite link**
   - Open `/admin` on the published URL.
   - Sign in with the owner password.
   - Add a tester (name/label only; no expiry unless you want one).
   - Click **Copy link** to copy the full `/beta?code=NSH-...` invite URL.

4. **Smoke-test the link**
   - Open the copied link in a fresh browser session.
   - Confirm it shows "You have full tester access." and the **START TESTING** button.
   - Confirm the home screen loads after tapping START TESTING.

5. **Hand it off**
   - Text the copied `/beta?code=...` link to testers.
   - Remind them: no payment, no subscription; the link just marks their device as a beta tester.

## Out of scope

- No changes to the existing beta feature, admin UI, or tester logic.
- No new locks or paywall changes; regular users still see the normal Plus/subscription flow.
