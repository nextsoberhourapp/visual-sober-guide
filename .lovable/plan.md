# Minimal Native iOS Integration — Fix Apple 4.2 Web-Wrapper Risk

Plan only. No redesign, no wording/screen/navigation/branding/subscription changes. Bundle ID stays `com.mmlegacyholdings.nextsoberhour`. Android and web keep working — every native call is guarded so non-iOS platforms fall back to today's behavior.

## What gets added (3 Capacitor plugins, nothing else)

| Integration | Plugin | Permission needed |
|---|---|---|
| Native share sheet | `@capacitor/share` | None |
| Native geolocation | `@capacitor/geolocation` | `NSLocationWhenInUseUsageDescription` (already in the iOS build plan) |
| Subtle haptics | `@capacitor/haptics` | None |

One new helper file: `src/lib/native.ts` — tiny wrappers that check `Capacitor.isNativePlatform()` and fall back to the web API everywhere else. All call sites import the helper, never the plugins directly.

## 1. Nearby Places / Location

- **Plugin:** `@capacitor/geolocation`
- **How:** New `getPosition()` helper in `src/lib/native.ts`. On native iOS it calls `Geolocation.getCurrentPosition()`; everywhere else it returns `navigator.geolocation` as today.
- **File that changes:** `src/routes/nearby.tsx` — the single `requestLocation()` function (lines ~149–159) swaps `navigator.geolocation.getCurrentPosition` for the helper. Same coords, same flow, same UI.
- **Permission:** `NSLocationWhenInUseUsageDescription` — already planned for injection in the iOS workflow; no new permission added.
- **Protection:** Android/web keep the browser geolocation path unchanged (the helper only branches on native iOS).

## 2. Sharing / Support

- **Plugin:** `@capacitor/share`
- **How:** New `shareText({ title, text })` helper. On native iOS it opens the real iOS Share Sheet via `Share.share()`; on web/Android it uses the existing `navigator.share` behavior, with the same existing no-op when unavailable.
- **Files that change** (one-line swap each, same buttons, same text):
  - `src/routes/win.tsx` (~line 206)
  - `src/routes/support.tsx` (~line 156, trusted-contact check-in)
  - `src/routes/progress.tsx` (~line 123)
  - `src/routes/leave.tsx` (~line 67)
  - `src/routes/flex.tsx` (~line 66)
- **What the user sees on iPhone:** the standard iOS share sheet (Messages, Mail, etc.) instead of the embedded browser's limited share — same tap, same content.

## 3. Haptics (kept subtle)

- **Plugin:** `@capacitor/haptics`
- **Exactly two haptic moments, nothing more:**
  1. Timer starts — light impact (`Haptics.impact({ style: Light })`) in `src/routes/hour.tsx` where the sober-hour timer begins.
  2. Timer completes / celebration — success notification (`Haptics.notification({ type: Success })`) at the existing completion point in `src/routes/hour.tsx` that already plays the chime and routes to `/win`.
- **No haptics** on navigation, buttons, or anywhere else. Web/Android: helper no-ops, zero change.

## 4. Voice / Audio

- Untouched. ElevenLabs playback via `src/lib/voice.ts` stays exactly as-is.
- No `NSMicrophoneUsageDescription` — confirmed the app has no recording or voice input.

## 5. How this reduces Guideline 4.2 risk

After this change the installed iOS app will use **three genuine native iOS APIs** through Capacitor (Core Location via the Geolocation plugin, the native `UIActivityViewController` share sheet, and Core Haptics), on top of its own sandboxed storage, icon, and splash — instead of being a pure remote-webview shell. These are native capabilities a website in Safari cannot provide in the same way, which is exactly the category Apple cites under 4.2. This meaningfully reduces the web-wrapper risk but does **not** guarantee approval — that decision is always Apple's.

## 6. Safety for existing Android / web

- Every native call lives behind `Capacitor.isNativePlatform()` (and platform checks) in `src/lib/native.ts`; web and Android keep their current code paths.
- The three plugins are pure JS-to-native bridges with no build-time side effects on the web bundle; they tree-shake to no-ops off-device.
- **Android configuration: no changes required.** The plugins work with the existing Android setup; only the iOS permission string is added (at iOS build time, per the existing iOS plan).
- `package.json` gains exactly three dependencies (`@capacitor/share`, `@capacitor/geolocation`, `@capacitor/haptics`) at the same v8 major as the existing Capacitor packages.

## Files changed (complete list)

1. `package.json` — add 3 plugins
2. `src/lib/native.ts` — NEW: `isNativeIOS()`, `getPosition()`, `shareText()`, `hapticLight()`, `hapticSuccess()`
3. `src/routes/nearby.tsx` — use `getPosition()`
4. `src/routes/win.tsx`, `support.tsx`, `progress.tsx`, `leave.tsx`, `flex.tsx` — use `shareText()`
5. `src/routes/hour.tsx` — two haptic calls

Nothing else. No new screens, no new permissions beyond location, no wording or flow changes.

## Risks

- Low: plugins are official Capacitor v8 packages, well-maintained.
- Location permission prompt now comes from iOS natively (same moment, same purpose); denial path already handled by the existing `denied` state.
- Haptics silently no-op if a device has them disabled — no failure mode.

READY FOR YOUR APPROVAL — NO CHANGES MADE
