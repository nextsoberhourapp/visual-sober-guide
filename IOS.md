# Next Sober Hour — iOS (App Store) build

The app itself is unchanged. This adds a native iOS shell that opens Next Sober
Hour full screen, with no browser bars, built in the cloud by Codemagic.

- App name: **Next Sober Hour**
- Bundle ID: **com.mmlegacyholdings.nextsoberhour**
- Loads: https://visual-sober-guide.lovable.app
- Native iOS integrations already in the app:
  - **Share** — opens the native iOS Share Sheet
  - **Geolocation** — uses native device location for Nearby Places
  - **Haptics** — subtle feedback on timer start and completion

Because the shell loads your published site, content-only updates may be
delivered through the existing remote-site architecture when permitted by
Apple. Updates that introduce or materially change app features or
functionality must remain compliant with Apple App Review requirements and may
require a new App Store submission.

There is no `ios/` folder in the repo on purpose. Codemagic creates it fresh on
every build with `npx cap add ios`, so it can never drift.

---

## Step 1 — Add the app in Codemagic

1. Go to https://codemagic.io and sign in with GitHub.
2. **Add application** → GitHub → `nextsoberhourapp/visual-sober-guide`.
3. Pick **Other / codemagic.yaml** as the project type. Codemagic will read the
   `codemagic.yaml` in the repo root.

## Step 2 — Create the App Store Connect API key

1. Open https://appstoreconnect.apple.com/access/integrations/api.
2. Click the **+** button next to **Active** API keys.
3. Name it (e.g. "Codemagic iOS build"), set **Access** to **App Manager** or
   **Admin**, and click **Generate**.
4. Copy the **Issuer ID**, the **Key ID**, and download the `.p8` private key
   file. You can only download it once.

## Step 3 — Create the certificate private key

This key is used by Codemagic's automatic signing to create or match the Apple
Distribution certificate. Never paste it into the repo or chat.

```bash
openssl genrsa -out ios_distribution_private_key.pem 2048
```

Copy the entire contents of `ios_distribution_private_key.pem` and save it as a
secure Codemagic variable named `CERTIFICATE_PRIVATE_KEY`. Store the `.pem`
file in a password manager or delete it after saving it in Codemagic.

## Step 4 — Add the signing environment variables

Codemagic → your app → **Environment variables**. Create a group named exactly:

```
app_store_connect
```

Add these variables to that group, all marked **Secure**:

| Variable | Value |
| --- | --- |
| `APP_STORE_CONNECT_KEY_IDENTIFIER` | your App Store Connect API Key ID |
| `APP_STORE_CONNECT_ISSUER_ID` | your App Store Connect Issuer ID |
| `APP_STORE_CONNECT_PRIVATE_KEY` | contents of the `.p8` private key |
| `CERTIFICATE_PRIVATE_KEY` | contents of the RSA private key PEM from Step 3 |
| `APP_STORE_APPLE_ID` | numeric App Store Connect app identifier |

Nothing secret is ever stored in the repository.

## Step 5 — Register the bundle ID and app in Apple Developer / App Store Connect

1. https://developer.apple.com/account/resources/identifiers/list — create an
   App ID with bundle ID `com.mmlegacyholdings.nextsoberhour`.
2. https://appstoreconnect.apple.com/apps — create the app with the same bundle
   ID and name **Next Sober Hour**.
3. Copy the numeric **Apple ID** from the app's page and paste it into the
   `APP_STORE_APPLE_ID` Codemagic variable.

## Step 6 — Run the build

Codemagic → **Start new build** → branch `main` → workflow
**Next Sober Hour - iOS Release (.ipa)** → Start.

The build installs dependencies, builds the web app, generates and syncs the
iOS project, wires automatic signing from your variables, resolves the next
build number from App Store Connect, and produces a signed App Store `.ipa`.

When it finishes, the **Artifacts** panel has the `.ipa` file.

Download it.

## Step 7 — Upload to App Store Connect

Use Apple's **Transporter** app or **Xcode** → **Organizer** → **Distribute App**
→ **App Store Connect** to upload the `.ipa`.

Nothing is published to the App Store automatically — the upload and review
submission are always yours to do by hand.

---

## Store listing items to have ready

- App icon: 1024 x 1024 PNG (generated from `resources/icon.png` during the
  build)
- At least 2 iPhone screenshots
- Short description (30 characters) and full description
- Privacy policy URL: https://visual-sober-guide.lovable.app/privacy-policy
- Content-rating questionnaire (App Store Connect walks you through it)

---

## Later updates

- Changed the app in Lovable? Publish it. Phones may receive content-only
  updates through the remote-site architecture when permitted by Apple.
- Need a new App Store build (plugin changes, icon, bundle settings, or a
  feature update that requires review)? Start a new Codemagic build. The
  workflow automatically reads the latest build number from App Store Connect
  and increments it, so each `.ipa` is ready to upload without manual
  version bumps.
