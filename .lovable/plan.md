# Privacy and security remediation plan (revised Oct 16, 2026)

This is a plan only. Nothing changes until you approve. Every phase keeps on-phone data (`nsh.*` storage), Plus subscriptions, the 7-day trial, prices and paid access exactly as they are. Billing files (`iap-android.ts`, `play-billing.*`, `iap.ts`, `plus.tsx`) are not touched.

---

## Phase 1: privacy and sensitive-data protections (website publish, no Android build)

### 1.1 Data minimization: what each AI feature really needs

| Feature (file / function) | Sent today | Minimum needed | Keep on the phone instead |
|---|---|---|---|
| Activity ideas (`src/lib/adventures.functions.ts`; callers in `pick.tsx`, `hour.tsx`, `moment.tsx`, `faith.tsx`) | minutes, energy, mood, body, social, mobility, budget, interests, **trigger text**, liked/rejected IDs, faith tradition and reading style | minutes, energy, body, social, mobility, budget, interest categories, faith on/off plus tradition | Replace trigger text with fixed **setting tags** chosen from a short list (for example "avoid crowds", "avoid bars", "avoid evenings"). Free-typed triggers never leave the phone. Filter liked/rejected on the phone after the reply instead of sending them. Drop mood (energy covers it) |
| Confidence (`src/lib/confidence.functions.ts` challenge/help) | goal ("what drinking helped you do"), **intimacy focus**, profile fields, seen list | goal as a **fixed category** (talk to people, relax, have fun…), minutes, energy | Never send intimacy text. Map it on the phone to a generic "dating / closeness" category, or turn it off for AI and use built-in fallbacks |
| Animals (`src/lib/animals.functions.ts`) | pet, place, vibe, profile, triggers, liked/rejected | pet type, home/out, vibe, minutes, budget | Same trigger and liked-list handling as above |
| Guide chat (`src/lib/guide.functions.ts` askGuide; `src/routes/guide.tsx`) | last 10 free-text messages | the current question plus one prior turn | Cut history to 2 turns. Before sending, strip on the phone anything that looks like a phone number, email or a saved contact's name, and the user's own name |
| Companion (`src/routes/companion.tsx`): check which AI call it uses during build | to verify | to verify | Apply the same rules |

The user's name, photo, contacts, stories, notes, wins and location are already never sent to the AI. I re-checked the AI input schemas, and none has fields for them. Tests will lock this in.

**Risks:** suggestions get slightly less personal, and older saved free-text triggers need mapping (unmatched ones simply stay on the phone). No saved data is deleted.

### 1.2 User choice before cloud AI
- **New:** a one-time sheet before the first AI request, in the same style as `src/components/DisclaimerSheet.tsx`. Picture plus 3 short lines: what's sent, to whom, and that names and contacts are never sent. Buttons: **"Use AI ideas"** and **"No thanks, use built-in ideas"**.
- The choice is saved on the phone (`nsh.ai-consent`: `yes` / `no`) and can be changed on the You tab (`src/routes/profile.tsx`, one toggle row).
- If declined, AI calls are skipped and the existing built-in content is used: `src/lib/secular-fallbacks.ts`, `faith-fallbacks.ts`, `deck.ts`, `scriptures.ts`, `secular-quotes.ts`. The Guide shows "Turn on AI in You to chat."
- A small helper `src/lib/ai-consent.ts` is checked in each caller before any AI request.
- **Risk:** some screens have no fallback yet. Each will be listed during build, and missing ones get built-in cards, not blank screens.

### 1.3 Voice cache
- `src/routes/api/voice.ts`: change `Cache-Control: public, max-age=86400, immutable` to **`Cache-Control: no-store`** plus `Pragma: no-cache`.
- `src/lib/voice.ts` fetchClip keeps its existing in-memory clip map for that session only (it's cleared when the app closes), so replays stay instant without disk or CDN copies.
- **Risk:** the same text gets re-requested on a new visit, at a small ElevenLabs cost.

### 1.4 Privacy Policy rewrite (`src/routes/privacy-policy.tsx`)
- Use the full draft from Oct 15 (AI, Guide, precise location / Google Maps Platform, ElevenLabs, Google Play, Stripe, anonymous timer events, error reports, phone backups, deletion limits, health information). Revise it to match 1.1–1.3: AI is opt-in, triggers are sent only as setting tags, Guide sends 2 turns, voice is not cached.
- Fix the `URL` constant and canonical link to `https://www.nextsoberhourapp.com/privacy-policy`.
- Add a privacy contact email. **Blocker: you need to provide the address.**
- Deletion wording must not claim that it removes server, provider, backup or Google Play data.
- Also check `src/routes/privacy.tsx` and `src/routes/terms.tsx` for the same outdated claims.

### 1.5 Tests (Vitest, next to `src/__tests__/voice.test.ts`)
- `ai-payload.test.ts`: each request builder never contains name, photo, contacts, stories, raw trigger text, intimacy text or coordinates.
- `ai-consent.test.ts`: with consent `no`, no AI server function is called and a fallback is returned.
- `voice-cache.test.ts`: the voice route returns `no-store`.
- `wipe.test.ts`: "Delete everything" removes `nsh.ai-consent` along with the rest.

**Android build:** not needed for any of Phase 1.

---

## Phase 2: verification, provider terms, Google Play declarations (no code or build)

### 2.1 Questions to settle with providers before sending recovery information
Consent alone does not satisfy these providers' terms. Each needs a written answer:
- **Lovable AI Gateway:** Does it log prompts or responses, and for how long? Is any of it used for training? Which sub-processors are used? Is there a DPA, or a BAA if it ever comes to that? Which region processes the data? Do its acceptable-use terms allow health-related content?
- **Google Gemini (through the gateway):** Which Google terms apply when requests go through Lovable (API or Vertex terms vs. consumer terms)? Retention and abuse-monitoring logging? Training opt-out? Are sensitive or health use cases restricted?
- **ElevenLabs:** Retention of input text and output audio? Training use and opt-out ("zero retention" mode, which tier)? DPA? Any limits on health content?
- **Google Maps Platform:** Do its terms on caching and logging location data match the policy wording?

Until these are answered, 1.1 limits what's sent to the minimum, and the policy names each provider.

### 2.2 Legal review (qualified counsel)
- **HIPAA:** Is NSH, or any pilot partner such as Sync Recovery Community, a covered entity or business associate? If a provider or treatment program hands out the app or receives its data, BAAs may be needed. The app is not assumed exempt.
- **42 CFR Part 2** (substance-use treatment records): does it apply if partners are federally assisted programs?
- **Consumer health laws:** FTC Health Breach Notification Rule and FTC Act Section 5; Washington My Health My Data Act; Nevada SB 370; Connecticut and other state consumer-health or sensitive-data rules (CO, VA, CA CPRA "sensitive personal information"); UK GDPR special-category data, since the app is offered in the UK.
- Whether opt-in consent (1.2) needs separate health-data consent wording.

### 2.3 Google Play Data Safety: proposed mapping (do not submit yet)

| Data type | Collected (stored by us) | Shared (sent to third party) | Ephemeral? | Status |
|---|---|---|---|---|
| Health info (setting tags, recovery goal category) | No | Yes, to the AI processor; optional | Yes | **Needs verification:** Play may treat service-provider transfer as not "sharing", and this depends on the 2.1 answers |
| Precise location | No | Sent to Google Maps Platform for one search; optional | Yes | Needs verification (service provider) |
| Other user-generated content (Guide text, text read aloud) | No | To the AI provider / ElevenLabs; optional | Yes, once 1.3 is in place | Needs verification |
| App activity: in-app interactions (anonymous timer events) | Yes | No | No | Needs verification: Play may consider the data anonymous and outside the form |
| Purchase history | Google Play handles it; the server receives status only | No | Yes | Needs verification |
| Crash logs / diagnostics (error reports) | Yes, by the hosting provider | No | No | Needs verification |
| Name, photo, contacts | On the phone only, not collected | No | — | Confirmed |

- **Encrypted in transit:** yes, for all of the above.
- **Deletion request mechanism:** on-phone wipe; server events can't be linked to a person. Needs your answer on the request channel (the contact email).

### 2.4 Health apps declaration (Play Console → App content)
Proposed: declare the app as a **health and wellness / addiction-recovery support** app, not a medical device, not clinical, and not handling health records. List the features (activity ideas, timers, support contacts). Make the disclaimer match `MedicalDisclaimer`. Have counsel confirm before submitting.

### 2.5 Verification tests (manual, after the Phase 1 publish)
On Android Internal Testing and on an iPhone browser: decline AI and confirm built-in ideas work; accept AI and confirm requests contain no name, contact or trigger text (browser network panel); confirm voice responses show `no-store`; confirm "Delete everything" works; confirm Plus, Restore, monthly/yearly and the trial screens are unchanged.

---

## Phase 3: native Android security (needs a new AAB)

### 3.1 Inspect the released AAB first (don't assume)
The native project isn't in this project. Codemagic generates it. To check the actual release:
1. Download the released AAB (Play Console → App bundle explorer → Download, or the Codemagic artifact for 1.0.2, build 3).
2. `bundletool dump manifest --bundle=app.aab` and read `android:allowBackup`, `android:fullBackupContent`, `android:dataExtractionRules`, `android:usesCleartextTraffic`, `android:debuggable`.
3. If rules files are referenced: `bundletool dump resources --bundle=app.aab --resource=xml/<name>` (or unzip and decode with `aapt2`) to see the cloud-backup and device-transfer sections.
4. Behavior test on a test phone: `adb shell bmgr backupnow com.mmlegacyholdings.nextsoberhour`, then check whether `app_webview/` (which holds localStorage) is included. For device-to-device transfer: `adb shell bmgr` with the transport set for D2D, or do a real phone-to-phone transfer and check whether the profile appears.
5. Record the results before deciding.

### 3.2 Changes (only if 3.1 shows backups include WebView data)
- `android/app/src/main/AndroidManifest.xml` (generated in Codemagic, so the change goes in `codemagic.yaml` or a committed `android/` folder): `allowBackup="false"`, plus `res/xml/data_extraction_rules.xml` (Android 12+) and `backup_rules.xml` excluding `app_webview` and shared prefs from cloud backup and device transfer.
- **Trade-off to decide:** existing users would no longer get their profile restored to a new phone. Data already on phones is untouched.
- In the same build: `@capacitor/android` 8.5.0 → 8.5.1 (security advisory). Review the `allowNavigation` list in `capacitor.config.ts` (remove `visual-sober-guide.lovable.app` only if it's not needed). Bump versionCode in `codemagic.yaml`.
- **Tests:** repeat 3.1 step 4; install over 1.0.2 and confirm the profile, wins, contacts and Plus survive the update; re-run monthly, yearly, trial and Restore on Internal Testing.
- **Requires a new AAB and a Play release.** No billing code changes.

---

## Open items needing you
- A privacy contact email (blocks 1.4 and 2.3).
- Provider answers (2.1) and legal review (2.2) before relying on the "Health info" classifications.
- Approval of the Android backup trade-off (3.2).
