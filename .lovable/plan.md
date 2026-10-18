# Google Play Data Safety: candidate map (read-only report)

This is a read-only report. Nothing in Play Console, the app, the policy, the database, billing, packages, or the live site was changed. Every answer is a CANDIDATE unless it is marked otherwise. No answer below is final.

Google's definitions used here: data is "collected" when it is sent off the device. It is "shared" when it is passed to a third party. Data that is only "processed ephemerally" may be exempt from collection. Google lists exemptions for sharing, such as service providers acting for the developer and transfers the user starts, but this report does not quote that list. Source: Play Console Help, "Provide information for Google Play's Data safety section" (support.google.com/googleplay/android-developer/answer/10787469). Whether each exemption applies to NSH is NOT VERIFIED.

## Data types

### 1. Location > Precise location
- **NSH data:** exact GPS coordinates and the search term, sent to Google Maps Platform when the user taps Find nearby.
- **Collected:** CANDIDATE YES. The data leaves the device through the app's server.
- **Shared:** CANDIDATE. Google Maps acts as a service provider, and the user starts the request, so a sharing exemption may apply.
- **Required/optional:** Optional.
- **Purpose:** App functionality.
- **Ephemeral:** NOT VERIFIED. NSH does not store the data, but Google logs platform requests.
- **Stored by NSH:** No (VERIFIED).
- **NSH retention:** None.
- **Provider retention known:** NO.
- **User deletion:** Not applicable for NSH. Google's logs are outside NSH's control.
- **Evidence:** NSH side VERIFIED. Provider side NOT VERIFIED.
- **Reason:** The coordinates leave the device. Only the provider's handling is unknown.

### 2. Health and fitness > Health info
- **NSH data:** recovery-related choices (urge level, alcohol nearby, triggers, support tone) and recovery content typed into Guide.
- **Collected:** CANDIDATE YES.
- **Shared:** CANDIDATE. The data goes to the AI provider through Lovable's AI gateway.
- **Required/optional:** Optional. It is sent only after the user turns on AI.
- **Purpose:** App functionality.
- **Ephemeral:** NOT VERIFIED. This depends on the AI provider's retention.
- **Stored by NSH:** No AI inputs are stored (VERIFIED). Timer records are covered under 5.
- **NSH retention:** None for AI inputs.
- **Provider retention known:** NO.
- **User deletion:** Delete Everything clears data on the phone. NSH cannot delete the provider's copies.
- **Evidence:** NOT VERIFIED / OWNER MUST CHECK.
- **Reason:** These choices describe alcohol recovery, which Google may treat as health information.

### 3. Personal info > Religious beliefs (Google's category may be named "Other info"; OWNER MUST CHECK)
- **NSH data:** faith details, sent only for Faith readings after the user turns on AI.
- **Collected:** CANDIDATE YES.
- **Shared:** CANDIDATE.
- **Required/optional:** Optional.
- **Purpose:** App functionality.
- **Ephemeral:** NOT VERIFIED.
- **Stored by NSH:** No (VERIFIED).
- **NSH retention:** None.
- **Provider retention known:** NO.
- **User deletion:** Data on the phone only.
- **Evidence:** NSH side VERIFIED. Provider side NOT VERIFIED.
- **Reason:** Faith details are sensitive data that leave the device.

### 4. Messages > Other in-app messages (or App activity > Other user-generated content; OWNER MUST CHECK)
- **NSH data:** Guide messages, at most 3 per request. Emails, phone numbers, and saved contact names are hidden, but other names and personal details can still get through.
- **Collected:** CANDIDATE YES.
- **Shared:** CANDIDATE.
- **Required/optional:** Optional.
- **Purpose:** App functionality.
- **Ephemeral:** NOT VERIFIED.
- **Stored by NSH:** No on the server (VERIFIED). A copy is saved on the phone.
- **NSH retention:** None on the server.
- **Provider retention known:** NO.
- **User deletion:** Delete Everything removes the phone copy.
- **Evidence:** NOT VERIFIED (provider side).
- **Reason:** These are free-text messages typed by the user.

### 5. App activity > App interactions
- **NSH data:** timer records: the message, activity, length, start time, whether it was completed, and what the user chose next. Each timer gets a fresh random session ID. There is no name, email, account, device, or IP column. The records may be recovery-related.
- **Collected:** YES (VERIFIED).
- **Shared:** NO (VERIFIED). The records are kept in the app's own database.
- **Required/optional:** CANDIDATE Required. They are created whenever the timer is used.
- **Purpose:** App functionality and analytics (the owner's stats page).
- **Ephemeral:** NO.
- **Stored by NSH:** Yes.
- **NSH retention:** Deleted automatically after 30 days by a daily cleanup at 02:00 UTC (VERIFIED).
- **Provider retention known:** Hosting provider logs are separate and NOT VERIFIED.
- **User deletion:** None on request. Delete Everything does not remove these records.
- **Evidence:** VERIFIED.
- **Reason:** The data leaves the device and is stored for 30 days.

### 6. Audio / text for Listen (Google category: OWNER MUST CHECK, possibly App activity > Other user-generated content)
- **NSH data:** the text being read, sent to ElevenLabs to make speech. No microphone audio is sent.
- **Collected:** CANDIDATE YES.
- **Shared:** CANDIDATE. ElevenLabs is a service provider.
- **Required/optional:** Optional.
- **Purpose:** App functionality.
- **Ephemeral:** NOT VERIFIED. ElevenLabs default logging applies.
- **Stored by NSH:** No (VERIFIED). A replay copy stays in memory while the app is open.
- **NSH retention:** None.
- **Provider retention known:** NO.
- **User deletion:** Not applicable for NSH.
- **Evidence:** NOT VERIFIED.
- **Reason:** The text leaves the device, and ElevenLabs logging was not turned off.

### 7. Financial info > Purchase history
- **NSH data:** the purchase token, checked by the app's server with the Google Play Developer API.
- **Collected:** CANDIDATE. NSH checks the token but does not store it in its database (VERIFIED). Plus status is cached on the phone.
- **Shared:** NO, beyond Google itself.
- **Required/optional:** Optional (Plus only).
- **Purpose:** App functionality (Plus access).
- **Ephemeral:** CANDIDATE YES.
- **Stored by NSH:** No on the server.
- **NSH retention:** None.
- **Provider retention known:** Google Play keeps its own purchase records.
- **User deletion:** Through Google.
- **Evidence:** OWNER MUST CHECK.
- **Reason:** The token is used only in the moment to check the purchase.

### 8. Device or other IDs / network data (IP address)
- **NSH data:** the IP address, seen by Google Fonts, the hosting provider, and other providers through normal requests.
- **Collected:** CANDIDATE NO. NSH does not use it.
- **Shared:** CANDIDATE NO.
- **Required/optional:** Required by how the internet works.
- **Purpose:** Not applicable.
- **Ephemeral:** NOT VERIFIED.
- **Stored by NSH:** No column for it (VERIFIED). Hosting logs are NOT VERIFIED.
- **NSH retention:** Unknown for hosting logs.
- **Provider retention known:** NO.
- **User deletion:** Not applicable.
- **Evidence:** OWNER MUST CHECK.
- **Reason:** Google's form does not clearly cover this case.

### Not collected (VERIFIED in code)
Name, email, phone number, contacts, photos, files, calendar, approximate location as a separate field, advertising ID, and web browsing. Saved trusted-contact details stay on the phone.

## A. Overall questions
- Collects or shares data: YES.
- Encrypted in transit: YES (VERIFIED). All requests use HTTPS.
- Users can request deletion: CANDIDATE NO. Delete Everything clears the phone, and server timer records expire after 30 days. There is no deletion on request. OWNER MUST CHECK.
- Independent security review: NO (not done).

## B. Health Apps declaration
CANDIDATE: the app may fit "Addiction / substance use support" or "Wellness". It provides no clinical or diagnostic content. OWNER MUST CHECK the current Play Console categories.

## C. Target audience
Draft: 18+ only. This matches the Terms (VERIFIED). The current Play Console setting is OWNER MUST CHECK, and the policy stays NOT READY TO PUBLISH until it matches.

## D. Privacy Policy URL
https://www.nextsoberhourapp.com/privacy-policy. The page exists in the code, but the corrected text is preview-only and not yet published.

## E. Data deletion
- On the phone: Delete Everything (VERIFIED).
- Server: automatic deletion after 30 days (VERIFIED). There is no deletion on request and no web form.
- Providers: outside NSH's control.

## F. Provider documentation still needed
1. Lovable AI gateway and its model providers: retention, logging, and training use for health and religious data.
2. ElevenLabs: default logging and retention, and whether turning logging off is available on your plan.
3. Google Maps Platform: request log retention.
4. Hosting provider: request log contents and retention.
5. Google Fonts: IP logging.

## G. Play Console questions you must check yourself
1. The current Data Safety answers already submitted.
2. The target audience and content settings.
3. The Health Apps declaration category.
4. How the form classifies Guide messages and Listen text.
5. Whether service-provider or user-initiated exemptions apply to Maps, the AI provider, and ElevenLabs.
6. Whether the "ephemeral" answer can be chosen for AI and voice.
7. The question on whether users can request deletion.
8. Whether the policy URL is reachable once the corrected text is published.

STOP. No changes were made.
