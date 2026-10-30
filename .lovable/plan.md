# Build Welcome + Help (Preview only)

Uses the approved Stage 4 / Stage 5 design, with the three approved wording changes. Nothing is published.

## What you will see
- **Welcome** (shows once): label "NEW", the prototype's welcome text and buttons. It says "Tap ? on the main screens for help." It counts as seen as soon as it appears, so Android Back never makes it come back on every open. People who already have a profile also see it once after the next publish.
- **Help (?)**: a small ? button at the top of the four main tabs only. It opens a Help page with the prototype's answers, except:
  - "Set Remind me later and Voice support" is removed (those can't be changed in the app).
  - "Go Plus" and "Where is my information kept?" answers are left out until approved.
- Back button and close (X) on Help; easy exit from Welcome.

## Then
- Run the full test suite and type check.
- Show you the Welcome and Help screens at a Samsung phone size (Light and Dark) as screenshots.

## Not changed
AI, consent, Listen/ElevenLabs, billing, timers, photos, existing navigation, privacy, security. No packages, no database, no paid requests, no publish.

## Technical details
- New: `src/components/WelcomeSheet.tsx`, `src/routes/help.tsx`, `src/components/HelpButton.tsx`, `src/lib/help-copy.ts`, tests in `src/__tests__/welcome-help.test.ts`.
- Edited: the four main tab routes (add HelpButton to header), `src/routes/__root.tsx` (mount Welcome).
- One new local key `nsh.welcome-seen` (already cleared by Delete Everything via `nsh.*`), read in `useEffect` to avoid hydration flash.
- Help route gets its own head() metadata.
- Tests: Welcome shows once, sets the key on display, the removed lines are absent, ? is on the four tabs only.
