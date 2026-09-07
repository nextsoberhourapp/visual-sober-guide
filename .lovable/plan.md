# Run iOS Release Build, Upload .ipa to App Store Connect, and Submit

## What I can and cannot do

- The build runs on Codemagic's machines, not here. No file changes are needed — `codemagic.yaml` is already configured with the `ios-release` workflow, signing, and App Store Connect upload (`publishing.app_store_connect` with `auth: integration`, `submit_to_app_store: false`).
- I cannot start the Codemagic build or submit for App Review. Those two clicks are yours (steps below).
- Uploading the .ipa to App Store Connect does NOT make the app live. Apple must review and approve it first. That is expected and required — the workflow intentionally does not auto-submit.

## Step 1 — You: Start the build in Codemagic

1. Open your Codemagic app → select the **ios-release** workflow ("Next Sober Hour - iOS Release (.ipa)").
2. Click **Start new build**.
3. Before starting, confirm:
   - The App Store Connect integration **Codemagic NSH 4** is connected (used for upload).
   - A matching App Store provisioning profile for `com.mmlegacyholdings.nextsoberhour` exists in Codemagic Code Signing Identities (`Next_Sober_Hour_App_Store`).
   - The `app_store_connect` environment group has `APP_STORE_APPLE_ID` set (used for build-number lookup).

## Step 2 — The build does this automatically

1. Builds the web app and syncs the Capacitor iOS project (Swift Package Manager, `App.xcodeproj`).
2. Generates icons, sets the location permission text, sets version `1.0`.
3. Auto-increments the build number from App Store Connect (latest + 1, or `1` for the first build).
4. Archives and exports a signed App Store `.ipa`.
5. Uploads the `.ipa` to App Store Connect via the Codemagic NSH 4 integration. Upload only — no App Review submission.

## Step 3 — You: Finish in App Store Connect

1. Wait for the build to finish processing in App Store Connect → your app → **TestFlight / Builds** (processing can take 15–60 minutes).
2. Complete the App Store listing if not done: screenshots, description, privacy details (nutrition labels — location usage must be declared), age rating, support URL.
3. Select the uploaded build under **App Store → your version (1.0) → Build**.
4. Answer export-compliance and content-rights questions.
5. Click **Add for Review** → **Submit to App Review**.

## Step 4 — Apple review

- Apple reviews (typically 24–48 hours). If approved and you chose manual release, click **Release this version** — then the app is live.
- If Apple rejects, send me the rejection message and I'll plan the fix (we've already addressed the 3.1.2(c) paywall and 4.2 web-wrapper concerns).

## What stays unchanged

- No changes to `codemagic.yaml`, signing, bundle ID `com.mmlegacyholdings.nextsoberhour`, build commands, Android workflow, or any app files, screens, subscriptions, pricing, plugins, or permissions.
