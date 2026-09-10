# Fix ITMS-90683: Add missing Always location purpose string (iOS only)

## Current state (verified)

- `codemagic.yaml`, step **"Set iOS permissions and version"** (lines 194–204) adds only:
  - `NSLocationWhenInUseUsageDescription` = "Next Sober Hour uses your location to show sober-friendly places and activities near you."
- No `NSLocationAlwaysAndWhenInUseUsageDescription` exists anywhere in the build → Apple's binary validation reports ITMS-90683 because the Capacitor Geolocation plugin's iOS code references Always-location APIs.

## Change (one file: `codemagic.yaml`, one step only)

In the **"Set iOS permissions and version"** step of `ios-release`:

1. Update the existing `NSLocationWhenInUseUsageDescription` Add/Set pair to the approved purpose text:
   `Next Sober Hour uses your location to show nearby sober activities, support options, and safe places when you use location-based features.`
2. Add the identical Add/Set fallback pattern for:
   `NSLocationAlwaysAndWhenInUseUsageDescription` = same purpose text.

Pattern (same style as the existing line):

```bash
/usr/libexec/PlistBuddy -c "Add :NSLocationAlwaysAndWhenInUseUsageDescription string \"...\"" "$INFO_PLIST" || \
/usr/libexec/PlistBuddy -c "Set :NSLocationAlwaysAndWhenInUseUsageDescription \"...\"" "$INFO_PLIST"
```

Also add a `PlistBuddy -c "Print"` of both keys after setting them so the build log proves both keys exist.

## Explicitly NOT changed

- No background location behavior, no `requestAlwaysAuthorization()`, no `UIBackgroundModes`, no background entitlement.
- `@capacitor/geolocation`, app code, app copy, pricing, navigation, branding.
- `capacitor.config.ts` (`server.url`, `allowNavigation`), Android workflow/permissions, bundle ID, signing, build-number logic, archive/export, App Store Connect publishing — all untouched.

## Resulting iOS Info.plist

- `NSLocationWhenInUseUsageDescription` — approved purpose text ✔
- `NSLocationAlwaysAndWhenInUseUsageDescription` — same purpose text ✔
- Foreground-only location behavior preserved ✔

No Codemagic build will be started. The next `ios-release` run in Codemagic picks this up automatically.
