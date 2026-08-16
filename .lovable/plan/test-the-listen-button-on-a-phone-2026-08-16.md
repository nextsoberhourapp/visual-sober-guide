# Test the Listen button on a phone

Goal: confirm the Listen (speak) button actually plays audio on a spiritual card and on the I-can-handle-this text steps at phone size, and that it fails gracefully if voice is unavailable.

## What I'll check

1. **Spiritual card** — open the faith screen at 390px wide, pick a tradition and a moment, load a card, tap LISTEN.
   - Button switches to a loading, then speaking state
   - The voice request returns audio (not an error status)
   - Tapping again stops playback
2. **I-can-handle-this steps** — walk to the text-heavy steps, tap LISTEN there and confirm the same behaviour.
3. **Failure path** — if the voice service is not connected, confirm the button shows a clear "voice unavailable" state instead of hanging or crashing.

## How

A phone-viewport browser run that records the voice request status codes and console errors, plus screenshots of the button in its resting, loading, speaking, and (if hit) failed states. No app code changes unless the test finds something broken — in that case I'll report what's wrong first.

## Note on the voice service

Voice playback goes through the ElevenLabs connection. If that key isn't linked in this environment, the request returns "voice service is not connected" and I'll report that as the reason instead of a UI bug, then we can decide whether to link the connector.
