# Prepare Next Sober Hour for iOS App Store (Codemagic .ipa)

No screens, wording, features, images, navigation, subscriptions, Android settings, package ID, or Bundle ID changes. Bundle ID stays `com.mmlegacyholdings.nextsoberhour`.

## Answers to your questions

### 1. Exactly which files/configurations get added or changed

| File | Change |
|---|---|
| `package.json` | Add `@capacitor/ios` (same v8 as the existing Android packages). Required — without it the iOS project cannot be generated. |
| `codemagic.yaml` | Add a second workflow `ios-release` alongside the untouched `android-release` workflow. |
| `IOS.md` | New short guide: the Codemagic setup steps and the App Store Connect checklist. |

Nothing else is touched. `capacitor.config.ts` already has the correct Bundle ID, app name, and server URL, and needs no edit.

### 2. What I need from you (Apple side)

You do this in your Apple accounts — no secrets ever go in the repo:

1. **Apple Developer Program membership** ($99/yr) — required to distribute on the App Store.
2. **An app record in App Store Connect** (App Store Connect → My Apps → + → New App → iOS, Bundle ID `com.mmlegacyholdings.nextsoberhour`). You must register that Bundle ID under your Apple team first.
3. **App Store Connect API key** (App Store Connect → Users and Access → Integrations → App Store Connect API → Generate): you get an **Issuer ID**, **Key ID**, and a downloadable **`.p8` key file**. Codemagic uses this to create the signing certificate and provisioning profile for you automatically ("automatic code signing"), so you do NOT need to manually manage certificates or provisioning profiles.
4. In Codemagic → your app → iOS code signing: connect that API key and enable automatic signing. This creates a `ios_signing` environment setup the workflow references.
5. Store listing items (not code): 6.7" and 6.5" iPhone screenshots, description, keywords, privacy policy URL (you already have `/privacy-policy` on the live site — that satisfies it).

### 3. Is the Capacitor iOS project present and ready?

**No.** There is no `ios/` folder in the repo and `@capacitor/ios` is not installed. This is intentional and matches the Android setup: the iOS project is generated fresh on every Codemagic run (`npx cap add ios` + `npx cap sync ios`), so the repo stays clean and never carries generated native code. The master icon artwork (`resources/icon.png`, foreground, background) already exists from the Google Play fix and is reused for the iOS app icon, so the iPhone icon matches the Android/Play icon exactly.

### 4. Capabilities / entitlements

The app is a native shell loading your published site full screen. I verified every existing feature against the code:

- **Microphone: NOT needed.** All voice features are playback only — the server generates speech (ElevenLabs via `/api/voice`) and the app plays it through an audio element (`src/lib/voice.ts`, `VoiceBar`, `SpeakButton`). There is no `getUserMedia`, `MediaRecorder`, or speech-recognition call anywhere. No `NSMicrophoneUsageDescription` will be added.
- **Location When In Use** usage description (`NSLocationWhenInUseUsageDescription`) — the "nearby places" feature asks for location. iOS rejects apps that request location without this string. Wording: "Next Sober Hour uses your location to suggest nearby sober-friendly places and activities."
- **No push notifications, no HealthKit, no Sign in with Apple, no App Tracking Transparency prompt** — the app does not use any of these.
- The location description is injected into `ios/App/App/Info.plist` at build time by the workflow script; no repo file carries it.

### 5. Exact steps from current project to a signed .ipa

1. I add `@capacitor/ios`, the `ios-release` workflow, and `IOS.md` (after you approve this plan).
2. You do the Apple items in section 2 (developer account, app record, API key, connect it in Codemagic).
3. In Codemagic, start build → workflow **Next Sober Hour - iOS Release (.ipa)**. The workflow then:
   - installs dependencies and builds the web app (same as Android)
   - runs `npx cap add ios` + `npx cap sync ios`
   - generates the iOS app icon set from the existing official artwork (`@capacitor/assets`)
   - injects the location usage description into `Info.plist` (no microphone entry — nothing records audio)
   - increments the build number (`CURRENT_PROJECT_VERSION`) each run via the App Store Connect API so every upload is accepted
   - builds and signs the archive with `xcodebuild` using Codemagic's automatic signing (certificate + profile created from your API key)
   - exports a signed `.ipa` and publishes it as a downloadable artifact
4. You download the `.ipa` from the Artifacts panel and upload it to App Store Connect (Codemagic can show the upload command, or you use Apple's free Transporter app — drag and drop).
5. In App Store Connect: attach screenshots/description, submit for review.

## Technical notes

- iOS release builds require a Mac runner — the workflow uses the same `mac_mini_m2` instance type already in use.
- Because the shell loads the published site, every Lovable publish reaches iPhones instantly with no App Store resubmission — same as Android.
- First submission of any app is typically reviewed within 24–48 hours; the age rating questionnaire will mention sensitive topics — answer honestly; the app contains no medical claims.
