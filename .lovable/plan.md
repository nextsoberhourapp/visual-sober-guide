# Real voice with ElevenLabs

Make the voice bar actually speak, in three real voices, and have the AI companion read its replies aloud.

## How the connection works

ElevenLabs is available as a connector. Connecting it once stores the API key on the server side of your app — you never paste a key into the code, and the key is never exposed to the browser. The app then calls ElevenLabs from the server whenever a voice line is needed.

If the connector isn't available for your workspace, the fallback is adding the ElevenLabs API key as a project secret; same result.

## What changes

1. **Connect ElevenLabs** — a connect card appears in chat; you pick or create the connection.

2. **Voice endpoint** — a server route that takes text plus a voice choice and streams back MP3 audio. Text stays under the request limit; long text is split at sentence boundaries.

3. **Voice bar becomes real** (`src/components/VoiceBar.tsx`)
   - Listen/Pause actually plays and pauses ElevenLabs audio
   - Mute silences playback
   - Calm / Warm / Steady map to three real ElevenLabs voices:
     - Calm → Lily (soft, gentle)
     - Warm → Jessica (warm, friendly)
     - Steady → Brian (low, grounded)
   - Voice choice and autoplay preference are saved to the profile so they carry across every screen
   - Autoplay on: the line speaks once when the screen opens (browsers block audio before any tap, so the first tap on the app unlocks it; after that autoplay works)
   - Loading state on the play button while audio is being generated; a quiet inline message if the voice service fails, with the text always still readable

4. **Spoken companion** (`src/routes/companion.tsx`) — each AI reply is spoken in the selected voice when autoplay is on, with a small speaker button on each AI message to replay it. Your own messages are never spoken.

5. **Caching** — repeated static lines (the same voice bar sentence in the same voice) are cached in the browser session so they aren't regenerated on every visit.

Nothing else changes: layout, copy, colors, and all existing flows stay as they are.

## Technical notes

- Server route `src/routes/api/voice.ts` (POST) calls `https://api.elevenlabs.io/v1/text-to-speech/{voiceId}/stream?output_format=mp3_44100_128` with `xi-api-key` from `ELEVENLABS_API_KEY`, model `eleven_turbo_v2_5`, and pipes the stream back as `audio/mpeg`.
- New `src/lib/voice.ts`: voice id map, chunking helper, a shared `useVoice()` hook owning a single `HTMLAudioElement` so only one line plays at a time app-wide.
- Voice + autoplay persisted through the existing `src/lib/profile.ts` localStorage profile.
- Errors surface the ElevenLabs status/body server-side in logs; the UI degrades to text-only.

## Cost note

ElevenLabs bills per character generated. Caching static lines and only speaking companion replies (not the whole screen) keeps usage low.
