# Prepare Next Sober Hour for Google Play (Android)

Goal: wrap the existing app in an Android shell so you can produce a signed `.aab`. Nothing in the app itself changes — same pages, flow, design, images, branding, payments, timer, profile.

## Why the wrapper approach

Next Sober Hour is a server-rendered app: its AI suggestions, voice, nearby places, and beta access all run on the server side. It cannot be frozen into a folder of static files without breaking those features. So the Android app uses Capacitor and loads your already-published site (`https://visual-sober-guide.lovable.app`) inside a full-screen native shell — no browser bars, app icon on the home screen, installable from Google Play. This is the standard, safest method for an app like yours, and it means every future update you publish in Lovable shows up in the Android app instantly, with no Play Store resubmission.

## What gets added

Only new files. No existing file is modified except `package.json` (adding Capacitor packages and two helper scripts).

- Capacitor packages: `@capacitor/core`, `@capacitor/cli`, `@capacitor/android`
- `capacitor.config.ts` with:
  - App name: `Next Sober Hour`
  - Package ID: `com.mmlegacyholdings.nextsoberhour`
  - Server URL pointing at your published site, HTTPS only
  - Splash/background color matched to the current dark theme (`#1a1f26`) so launch looks identical to the app
- `ANDROID.md` — a short step-by-step build guide written for a non-developer

## What you do after approval

The Android native folder itself must be generated and built on your own computer (Google requires Android Studio's signing tools; that cannot run inside Lovable). The guide will walk through it, in this order:

1. GitHub button (top right in Lovable) → export the project to GitHub, then download it to your computer.
2. Install Android Studio (free) and Node.js.
3. In the project folder run: `npm install`, then `npx cap add android`, then `npx cap sync`.
4. Open the `android` folder in Android Studio.
5. Menu: **Build → Generate Signed App Bundle / APK → Android App Bundle** → create a new keystore (save it and its password somewhere permanent — Google Play requires the same key for every future update) → Release → Finish.
6. The `.aab` lands in `android/app/release/`. Upload it in Google Play Console → your app → Production → Create new release.

## Play Store items you will also need

Not code, but required before Play accepts the app: app icon (512x512), feature graphic (1024x500), at least two phone screenshots, short and full description, and a privacy policy URL — you already have one at `/privacy-policy`, which satisfies that requirement.

## Not included

No redesign, no new features, no navigation changes, no push notifications, no native plugins beyond what the shell needs.
