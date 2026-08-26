# Next Sober Hour — Android (Google Play) build guide

The app itself is unchanged. This adds a native Android shell that opens
Next Sober Hour full screen, with no browser bars.

- App name: **Next Sober Hour**
- Package ID: **com.mmlegacyholdings.nextsoberhour**
- Loads: https://visual-sober-guide.lovable.app

Because the shell loads your published site, anything you publish in Lovable
shows up in the Android app right away — no new Play Store upload needed.

---

## What you need on your computer

1. **Node.js** — https://nodejs.org (take the LTS button)
2. **Android Studio** — https://developer.android.com/studio (free)

The signed `.aab` must be built on your own computer. Google's signing tools
only run in Android Studio.

---

## Step 1 — Get the code

In Lovable, top right: **GitHub → Connect / Export to GitHub**.
Then on GitHub press the green **Code** button → **Download ZIP**, and unzip it.

## Step 2 — Create the Android project

Open Terminal (Mac) or Command Prompt (Windows), go into the unzipped folder, and run:

```bash
npm install
npx cap add android
npx cap sync android
```

You now have an `android` folder. That is the Android project.

## Step 3 — Open it in Android Studio

Android Studio → **Open** → select the **android** folder inside your project.
Wait for the bottom status bar to finish ("Gradle sync finished").

## Step 4 — Build the signed .aab

Menu: **Build → Generate Signed App Bundle / APK…**

1. Choose **Android App Bundle** → Next
2. Click **Create new…** for the key store
   - Pick a location you will never lose (also back it up to cloud storage)
   - Set a password, key alias, and key password — **write these down**
   - Google Play requires this same key for every future update. If you lose it,
     you cannot update your app.
3. Next → build variant **release** → **Create / Finish**

When it finishes, Android Studio shows a "locate" link. The file is at:

```
android/app/release/app-release.aab
```

## Step 5 — Upload to Google Play

1. Go to https://play.google.com/console
2. Create the app (name: Next Sober Hour)
3. Left menu: **Release → Production → Create new release**
4. Upload `app-release.aab`
5. Fill out the store listing, then **Send for review**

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
- Changed the app name, icon, or package settings? Run `npx cap sync android`,
  bump `versionCode` in `android/app/build.gradle`, rebuild the `.aab`, upload it.
