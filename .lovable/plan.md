# Set Android versionCode to 2 for the next Play submission

Icon-only build config change. No pages, text, navigation, features, app name, package ID, or signing changes.

## What I can and cannot do

I can make the build produce versionCode 2 without you touching Codemagic settings.

I cannot run the Codemagic build or produce the signed `.aab` here — signing needs the Android SDK and your private keystore, which exist only in Codemagic. The `.aab` download stays a Codemagic step.

## The change

In `codemagic.yaml`, the "Apply version code / name (optional)" step only rewrites `versionCode` when the `ANDROID_VERSION_CODE` variable exists. You confirmed it is not set in Codemagic, so every build ships Capacitor's default `versionCode 1` — which is why Play would reject the upload as a duplicate.

Fix: give the step defaults in the workflow `vars` block:

```text
ANDROID_VERSION_CODE: "2"
ANDROID_VERSION_NAME: "1.0.1"
```

A Codemagic environment variable of the same name still wins if you ever set one, so this is a safe floor, not a lock. The step already prints the resulting `versionCode`/`versionName` lines so you can confirm it in the build log.

`ANDROID.md` gets one line: bump the number in `codemagic.yaml` (or override in Codemagic) before each new Play upload.

## What you do after I commit

1. Codemagic → Start new build → branch `main` → workflow **Next Sober Hour - Android Release (.aab)**.
2. In the log, check the "Apply version code / name" step prints `versionCode 2`.
3. Download `app-release.aab` from the Artifacts panel.
4. Play Console → Production → Create new release → upload it, and set the store listing icon to the exported 512x512 PNG so store and device icons match.

For the submission after this one, change `ANDROID_VERSION_CODE` to `3`.

## Files touched

- `codemagic.yaml` — two lines added under `environment.vars`
- `ANDROID.md` — one clarifying line about where the version number now lives
