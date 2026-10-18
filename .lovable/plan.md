# Google Play Data Safety: candidate answers (read-only)

This is a suggested set of answers for you to review. Nothing gets entered into Play Console, and no app code, policy, or published site changes. Every answer is a CANDIDATE until you compare it with your current Play Console form and with the providers' own documentation.

## Overall questions
- Does the app collect or share user data? **Yes**, because of AI, location, voice, timer records, and purchases.
- Is all collected data encrypted in transit? **Yes**. All requests use HTTPS (VERIFIED in code).
- Can users request data deletion? **Partly.** Delete Everything clears the data on the phone, and timer records on the server are deleted automatically after 30 days. Choose this answer carefully: there is no way to delete server records on request. OWNER DECISION.

## Data types (candidates)
| Data type | Collected / shared | Optional? | Purpose | Notes |
|---|---|---|---|---|
| Precise location | Shared with Google Maps when the user taps Find nearby | Optional | App functionality | Not stored in the app database |
| Health info (recovery-related choices, Guide messages) | Sent to AI only after opt-in | Optional | App functionality | Choose "processed ephemerally" only if the AI provider's documentation confirms it |
| Religious beliefs (Faith details) | Sent to AI only for Faith readings, after opt-in | Optional | App functionality | Same note as health info |
| Other user content (Guide messages) | Sent to AI after opt-in | Optional | App functionality | Emails, phone numbers, and saved contact names are hidden as a risk reduction only, so not every personal detail is removed |
| Audio / text for Listen | Text sent to ElevenLabs | Optional | App functionality | ElevenLabs logging is NOT VERIFIED |
| App activity (timer records) | Collected | Required to use the timer | Analytics, app functionality | Kept for 30 days; no name, email, account, device, or IP column |
| Purchase history | Collected by Google Play; the server checks the purchase | Optional | App functionality | Confirm in Play Console whether this must be declared |
| IP address / network info (Google Fonts, hosting) | Handled by those services | Required | Normal app operation | Check whether Google treats this as collection |

Never declared: advertising, selling data, or tracking, because there are no ads and no sale (VERIFIED).

## Items you must check before answering
1. Does the AI provider (through Lovable) keep or log the data? This decides whether to choose "ephemeral".
2. ElevenLabs default logging and retention.
3. Google Maps Platform request logging, which counts as "shared".
4. Whether the Play Console target audience matches 18+.
5. How Play Console defines "collected" when the data only passes through a provider.

## What I will deliver
Once you approve, a final report with section-by-section candidate answers, each marked VERIFIED, NOT VERIFIED / CANNOT DETERMINE, or OWNER MUST CHECK. Then I stop. No edits, no publishing.
