# Next Sober Hour — Android (Google Play) build

The app itself is unchanged. This adds a native Android shell that opens
Next Sober Hour full screen, with no browser bars, built in the cloud by
Codemagic.

- App name: **Next Sober Hour**
- Package ID: **com.mmlegacyholdings.nextsoberhour**
- Loads: https://visual-sober-guide.lovable.app
- Repo: `nextsoberhourapp/visual-sober-guide`, branch `main`

Because the shell loads your published site, anything you publish in Lovable
shows up in the Android app right away — no new Play Store upload needed.

There is no `android/` folder in the repo on purpose. Codemagic creates it
fresh on every build with `npx cap add android`, so it can never drift.

---

## Step 1 — Add the app in Codemagic

1. Go to https://codemagic.io and sign in with GitHub.
2. **Add application** → GitHub → `nextsoberhourapp/visual-sober-guide`.
3. Pick **Other / codemagic.yaml** as the project type. Codemagic will read
   the `codemagic.yaml` in the repo root.

## Step 2 — Create your signing keystore

Codemagic → your app → **Settings → Code signing identities → Android keystores**
→ **Generate keystore** (or upload one you already have).

Write down the keystore password, key alias, and key password, and download a
copy of the keystore file. Google Play requires the same key for every future
update — if you lose it you cannot update the app.

## Step 3 — Add the signing environment variables

Codemagic → your app → **Environment variables**. Create a group named exactly:

```
google_play_signing
```

Add these four variables to that group, all marked **Secure**:

| Variable | Value |
| --- | --- |
| `CM_KEYSTORE` | the keystore file (add as a **file** variable — Codemagic base64-encodes it) |
| `CM_KEYSTORE_PASSWORD` | keystore password |
| `CM_KEY_ALIAS` | key alias |
| `CM_KEY_PASSWORD` | key password |

Nothing secret is ever stored in the repository.

## Step 4 — Run the build

Codemagic → **Start new build** → branch `main` → workflow
**Next Sober Hour - Android Release (.aab)** → Start.

The build installs dependencies, builds the web app, generates and syncs the
Android project, wires release signing from your variables, and runs
`bundleRelease`.

When it finishes, the **Artifacts** panel has:

```
app-release.aab
```

Download it.

## Step 5 — Upload to Google Play

1. https://play.google.com/console
2. Create the app (name: Next Sober Hour)
3. **Release → Production → Create new release**
4. Upload `app-release.aab`
5. Fill out the store listing, then **Send for review**

Nothing is published to Google Play automatically — the upload is always yours
to do by hand.

---

## Store listing items to have ready

- App icon: 512 x 512 PNG
- Feature graphic: 1024 x 500
- At least 2 phone screenshots
- Short description (80 characters) and full description
- Privacy policy URL: https://visual-sober-guide.lovable.app/privacy-policy
- Content rating questionnaire and data-safety form (Play walks you through both)

---

## Later updates

- Changed the app in Lovable? Just publish. Phones get it automatically.
- Need a new Play Store build (name, icon, package settings)? Google Play
  rejects a second upload with the same version, so bump `versionCode` and
  `versionName` first. The Android project is generated per build, so set them
  in Codemagic: **Environment variables** → add `ANDROID_VERSION_CODE` (2, 3, …)
  and `ANDROID_VERSION_NAME` (1.0.1, …), then start a new build and upload the
  new `.aab`.

---

## App icon

The launcher icon is generated at build time from `resources/icon.png`
(master), `resources/icon-foreground.png` (adaptive foreground) and
`resources/icon-background.png` (flat white). The `Generate the Next Sober
Hour app icons` step in `codemagic.yaml` stamps every launcher density, the
round icon and the adaptive layers from those files, so the on-device icon
always matches the Play Store listing icon.

Use `next-sober-hour-play-icon-512-v2.png` as the Play Console store listing
icon — it is exported from the exact same master artwork.

Before each new upload, bump `ANDROID_VERSION_CODE` (2, 3, …) and optionally
`ANDROID_VERSION_NAME`, then start a new build. These now live in
`codemagic.yaml` under `environment.vars` (currently `2` / `1.0.1`); a
Codemagic environment variable of the same name overrides them.
