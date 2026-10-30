# Privacy Wording Fix (Preview only, not published)

Only on-screen wording changes. AI, consent, voice, Autoplay behavior, Maps, billing, timers, storage and security stay exactly as they are.

## 1. You screen privacy card (`src/routes/profile.tsx`, lines 431-434)

Replace:
- Title "Everything you type stays on this phone"
- Body "Nothing is shared unless you tap Call, Text or Share."

With:
- Title: **"Your privacy and choices"**
- Body: **"Your preferences and trusted contacts are saved on this device. Some features use external services for AI, voice, nearby places, and purchases. Voice Autoplay can send text automatically when enabled, and limited timer activity is sent to our server."**

The "How we handle your info" button stays right below it, unchanged.

## 2. Privacy page (`src/routes/privacy.tsx`)

Keep all existing lines. Change or add only these:

- **Delete section** (replaces "In the You tab, tap Delete everything on this device. It clears this phone." and "Timer records on our server are deleted automatically after 30 days."):
  "In the You tab, tap Delete everything on this device. It removes the information Next Sober Hour saved on this phone. It doesn't remove other apps' data or anything else on your phone. It also can't reach the short timer records on our server; those are not removed right away, and an automatic daily cleanup deletes them once they are 30 days old."
- **Listen line**, add: "If Autoplay is on, some screens read aloud on their own, so that text goes to ElevenLabs without a tap. You can turn Autoplay off in the You tab."
- **New line** under what is sent: "Google Play purchases: a purchase code goes to Google Play to confirm your Plus subscription."

Cleanup check (read-only, done today): the daily cleanup job is switched on, runs every day at 02:00 UTC, and its last run on Oct 29, 2026 succeeded. That supports the 30-day wording. Because it runs once a day, a record can last up to about one extra day past 30 days. The wording says "once they are 30 days old", not "within 30 days", so it stays accurate.

## 3. Tests (small, wording-free rules only)

- One test that the You page privacy card no longer contains "stays on this phone" or "Nothing is shared unless you tap" (keeps the false promise from coming back).
- No snapshot or style tests.

## 4. Checks and report

- Run full test suite and type check.
- Report exact files changed and results.
- Do not publish.

## Not included (separate decisions)
- Whether Autoplay should default to off.
- Play Console Data Safety update (you do this in Play Console; I can give a checklist).
- Legal review of the policy.
