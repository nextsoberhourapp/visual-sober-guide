# iOS location warning audit (ITMS-90683) — findings and smallest fix

## 1. Why Apple flags Always-location

The app itself never asks for background or "Always" location. The reference comes from Apple's official Capacitor Geolocation plugin, which the iOS build includes.

Evidence found in the installed plugin:

- `@capacitor/geolocation/ios/Sources/GeolocationPlugin/GeolocationConstants.swift:22` declares the string `"NSLocationAlwaysAndWhenInUseUsageDescription"`.
- `GeolocationPlugin.swift` (lines 95, 139, 239) handles the `authorisedAlways` case when reading the current permission status.
- The plugin depends on Apple/Ionic's `IONGeolocationLib` package (`Package.swift`), pulled in at build time, which wraps Core Location and touches the Always-authorization API surface.

Apple's binary scanner sees those symbols and asks for the matching purpose string, even though nothing in the app ever calls `requestAlwaysAuthorization()`.

## 2. Files, plugins and settings involved

- Plugin: `@capacitor/geolocation` v8 (plus its `IONGeolocationLib` dependency) — the source of the Always references. Not app code.
- App usage: `src/lib/native.ts` calls `Geolocation.getCurrentPosition()` only (one-shot, foreground). `src/routes/nearby.tsx`, `animals.tsx`, `confidence.tsx`, `blueprint.tsx` use browser geolocation.
- Info.plist generation: `codemagic.yaml` lines 197-201 write `NSLocationWhenInUseUsageDescription` into the generated `ios/App/App/Info.plist` with PlistBuddy. No `INFOPLIST_KEY_*` build settings, no entitlements file, no `UIBackgroundModes: location`, no background-location config anywhere.
- No `requestAlwaysAuthorization()`, `allowsBackgroundLocationUpdates`, or continuous tracking in app code.

## 3. Does the app need Always/background location?

No. Every location read is a single foreground lookup triggered by a user tap. When-In-Use is the correct and sufficient permission.

## 4. Smallest Apple-compliant fix

Keep foreground-only permission and do NOT add the Always key. Update the existing When-In-Use purpose string to the wording you supplied, so the declared purpose matches the actual behavior.

Change in `codemagic.yaml`, iOS Info.plist step only — the purpose string text on both the Add and Set PlistBuddy lines becomes:

"Next Sober Hour uses your location to show nearby sober activities, support options, and safe places when you use location-based features."

Nothing else in that step or anywhere else changes.

## 5. Files proposed for change

- `codemagic.yaml` — two lines, text of the location purpose string only.

That's it. No app code, no `capacitor.config.ts`, no plugins added or removed.

## 6. Location keys in the resulting iOS build

- `NSLocationWhenInUseUsageDescription` — present, with the new string.
- `NSLocationAlwaysAndWhenInUseUsageDescription` — absent, intentionally.
- No location entitlements, no background location modes.

## 7. Foreground location still works

Yes. `Geolocation.getCurrentPosition()` only requires When-In-Use; the Nearby, Animals, Confidence and Blueprint flows are untouched, and web/Android fall back exactly as today.

## 8. Nothing unrelated changes

Safari-launch fix, `server.url`, `allowNavigation`, Google Maps, screens, pricing, subscriptions, product IDs, purchase logic, navigation, branding, Android workflow, bundle ID (`com.mmlegacyholdings.nextsoberhour`), Codemagic signing, build-number logic, archive/export, and App Store Connect publishing all stay byte-identical.

## Important caveat about the warning

ITMS-90683 is a warning, not a rejection — Build 3 was accepted. With the plugin present, the warning email can appear again on future uploads even after this fix, because the reference lives in Apple's own plugin library, not in your app. Two ways to make it stop, if you ever want that:

- Add the Always purpose string (accurate-but-broader declaration; can invite reviewer questions since the app never asks for it), or
- Remove `@capacitor/geolocation` and let iOS use the in-app browser location instead — this would reduce the native-API footprint you added for Guideline 4.2, so I don't recommend it.

Recommendation: ship the foreground-only string above and ignore the warning if it reappears.

No Codemagic build will be started.
