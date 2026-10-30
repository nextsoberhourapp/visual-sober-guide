# Privacy Wording Fix (Preview only, not published)

Only on-screen wording changes. AI, consent, voice, Autoplay behavior, Maps, billing, timers, storage and security stay exactly as they are.

## 1. You screen privacy card (`src/routes/profile.tsx`, lines 431-434)

Replace:
- Title "Everything you type stays on this phone"
- Body "Nothing is shared unless you tap Call, Text or Share."

With:
- Title: **"Your details stay on this phone"**
- Body: **"Your profile, contacts and saved plans stay here. Some features send what they need to work: AI ideas and Guide (only if you turn AI on), Listen, Find nearby and a short timer record. See How we handle your info."**

The "How we handle your info" button stays right below it.

## 2. Privacy page additions (`src/routes/privacy.tsx`)

Keep all existing lines. Add or extend only these:
- Listen line, add: "If Autoplay is on, some screens read aloud on their own, so that text goes to ElevenLabs without a tap. You can turn Autoplay off in the You tab."
- Delete section, add: "Delete everything clears this phone. It can't reach the short timer records on our server; those are deleted automatically within 30 days."
- New line under what is sent: "Google Play purchases: a purchase code goes to Google Play to confirm your Plus subscription."

## 3. Tests (small, wording-free rules only)

- One test that the You page privacy card no longer contains "stays on this phone. Nothing is shared" (guards the false promise from coming back).
- No snapshot or style tests.

## 4. Checks and report

- Run full test suite and type check.
- Report exact files changed and results.
- Do not publish.

## Not included (separate decisions)
- Whether Autoplay should default to off.
- Play Console Data Safety update (done by you in Play Console; I can give a checklist).
- Legal review of the policy.
