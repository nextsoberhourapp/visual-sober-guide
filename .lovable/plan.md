# Listen button failure (Samsung Preview): findings and proposed fix

Read-only so far. No audio was generated, nothing was changed, built or published.

## A. Root cause: not yet confirmed

**Verified facts**
- LISTEN uses only ElevenLabs, through the app's own `/api/voice` endpoint. There is no browser-speech fallback.
- "Try again" shows whenever any step fails, whether the request to the voice service or the phone's playback. The app does not record which step failed, so the label alone can't tell us why.
- The ElevenLabs key is present and the service recognizes it. The key isn't allowed to read its own usage, so I could not check the remaining monthly allowance.
- The website-address check (added in the security work) rejects any address not on a fixed list. A local test with empty text, which costs nothing, confirmed it: an address that isn't listed, such as `…lovableproject.com`, gets "Forbidden". Listed addresses get through.
- Allowed today: www/bare nextsoberhourapp.com, visual-sober-guide.lovable.app, id-preview--…lovable.app, project--…lovable.app, and project--…-dev.lovable.app.

**Hypotheses, most likely first**
1. **The phone opened Preview from an address not on the list.** The Lovable preview link or a QR-code link can use another address, which gets "Forbidden" and then "Try again". This fits a failure right after the tap, with no spinner. It would affect Preview only, not production.
2. **ElevenLabs refused the request** because the allowance ran out, the plan or billing has a problem, or the key lacks speech permission. The app turns this into a "busy" error, then "Try again". This would affect Preview and production alike.
3. **The voice limit was hit or couldn't be checked.** The limit is 30 clips a minute and 400 a day per visitor. If the visitor-address header is missing, or the database check fails, the endpoint blocks the request on purpose. Normal use is unlikely to hit this.
4. **Android Chrome blocked playback.** The app starts playback only after the download finishes. Chrome normally still allows this right after a tap, but a slow network can matter. Lower likelihood.
5. Ruled out: the audio is MP3 with the right type, so format isn't the cause. Clips are played from a local in-memory copy, not a link that can expire. The request goes to the same site, so cross-site rules don't apply. Listen doesn't require sign-in or AI consent.

## B. Files and services
- `src/components/SpeakButton.tsx` (label logic), `src/lib/voice.ts` (`useVoice`, `fetchClip`, `playUrl`)
- `src/routes/api/voice.ts` → `src/lib/voice-route.server.ts` (address check, rate limit, ElevenLabs call)
- `src/lib/rate-limit-core.ts` (`ALLOWED_ORIGINS`, `checkOrigin`), `src/lib/rate-limit.server.ts`
- ElevenLabs text-to-speech (`eleven_turbo_v2_5`, MP3)

## C. Who is affected
- **Same code everywhere:** Preview, the live website and the Android app (which loads the live site) all use this same Listen code. The live site has not been published with the new address check yet.
- **Preview:** confirmed failing on your Samsung; the cause is unknown.
- **Android production:** unknown and untested. It is affected by hypothesis 2, and by 3 only if the visitor-address header is missing.
- **Every Listen button is affected the same way:** activity cards, the timer voice bar, the win screen, Guide, Stories, Game Plan, Confidence, Flex, Blueprint, Faith/Spiritual, Companion and the voice preview in Profile.

## D. Smallest safe fix, in two steps

**Step 1: find the cause (no paid audio).** On your Samsung, note the exact address in Chrome's address bar on the failing screen. With your approval, make **one** short paid Listen request in Preview (a few words, under 1 cent) and check its result code in the server logs. That tells us which hypothesis is right.

**Step 2: fix only what Step 1 shows.**
- If it's the address: add the exact address(es) the Lovable preview uses to the allowed list. That is a one-line change; there are no wildcards.
- If it's ElevenLabs: no code change. You fix the allowance or billing on your ElevenLabs account.
- For every cause: add a **fallback to the phone's built-in voice** (browser speech) when ElevenLabs fails or is busy. It is free, sends nothing anywhere and works on Android Chrome. It is about 20 lines in `src/lib/voice.ts`, and the button keeps "Try again" only if the fallback also fails.
- Log only a short failure code on the device (forbidden, busy, refused, or playback). Never log the text or the audio.

## E. Security, privacy, cost and speed
- The allowed list stays an exact list, so cross-site protection is unchanged.
- The fallback adds no network calls, no cost and no stored data. The text stays on the phone. It reuses the same text, so the existing email and phone stripping still applies.
- Cost: only the one approved test clip. The speed impact is minimal (no new packages).

## F. Tests and Samsung checks
- **New tests:**
  - an address not on the list gets 403
  - the Preview address gets through
  - an ElevenLabs refusal gets 502
  - when the clip fetch fails, the browser voice is used
  - when the browser voice is unavailable, the button shows "Try again"
  - Stop also stops the browser voice
  - Delete Everything stops the browser voice
- **Missing today:** there is no test for the "Try again" path or a playback failure.
- **On the Samsung:** Do → Outside → 15 min → Walk the block → LISTEN plays.
  - Stop works, and the next tap plays again.
  - On a weak connection or in airplane mode, the phone's own voice is used.
  - Also try Listen on the timer screen, on Guide, and in the installed Android app after publish.

## G. Release recommendation: IMPORTANT, possibly BLOCKER
- If Step 1 shows an ElevenLabs refusal, it's a **BLOCKER**: Listen would fail for everyone after publish, and accessibility depends on it.
- If it's only the Preview address, it's **IMPORTANT**: production is likely unaffected, but it needs a check on the device.

## H. Files to change (after Step 1 and your approval)
- `src/lib/rate-limit-core.ts`: allowed-address list only, if Step 1 points there.
- `src/lib/voice.ts`: the browser-voice fallback and the failure code.
- `src/__tests__/voice.test.ts`, plus a small test for the address check.
- **Not touched:** rate limits, AI consent, billing, privacy, timers, Maps, photos, navigation, swipe, ElevenLabs voices and settings, packages, database and Android files. Nothing is published.
