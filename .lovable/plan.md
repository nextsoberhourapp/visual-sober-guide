# Provider documentation review (read-only report)

Nothing was changed in Play Console, the app, the privacy pages, the database, billing, AI or packages. The routine package update was not run. Source pages showed dates from 2025–2026. Dates are quoted as displayed.

## Correction to the working map
Timer records: Collected YES (VERIFIED). Deleted after 30 days YES (VERIFIED). Shared: CANDIDATE NO / NOT VERIFIED.

## Provider table

| Provider | NSH data sent | Role | Logging | Retention | Training / use | Zero-retention | Deletion | SP exemption supported? | Collected | Shared | Ephemeral | Evidence | Source | Owner action |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Lovable AI Gateway (Lovable Labs Inc.; models from OpenAI / Google Gemini) | AI choices, faith details (Faith only), up to 3 Guide messages | Processor "on behalf of and under the instructions of the Customer". The DPA page says it covers Business/Enterprise. Pro coverage NOT VERIFIED | Gateway payload logging NOT VERIFIED | NOT VERIFIED (only "as long as needed" for operational logs) | Docs say app-user data is not used to train Lovable models (VERIFIED). Provider contracts "restrict" training. No absolute guarantee | NOT VERIFIED (none documented) | DPA: 30 days after termination. No per-request deletion | NOT VERIFIED (Pro DPA scope unclear) | CANDIDATE YES | CANDIDATE | NOT VERIFIED | Partly VERIFIED | lovable.dev/terms (Aug 2026), /privacy (Sep 15 2026), /data-processing-agreement (Nov 2025), docs.lovable.dev/features/ai, /features/business/data-opt-out | Ask Lovable: Pro DPA coverage, Gateway logging/retention, permission for sensitive data |
| Lovable Cloud (hosting/database, built on Supabase) | Timer records; normal web requests | Processor for Customer Personal Data. Independent controller for "Service Data, Log Data" | Request logs exist (VERIFIED). IP capture NOT VERIFIED | Log and backup retention NOT VERIFIED | No training on Customer Personal Data (VERIFIED). Service Data may be used for product/model work | None | Remove Cloud deletes the instance. Backup purge NOT VERIFIED | Partial: processor wording fits Google's definition, but Pro DPA coverage NOT VERIFIED | Timer: YES | CANDIDATE NO | NO | Partly VERIFIED | DPA; docs.lovable.dev/integrations/cloud, /features/logs, /features/database | Confirm the DPA applies to the Pro workspace |
| ElevenLabs | Text to be spoken (no microphone audio) | Service provider / processor under customer contract (VERIFIED). Published DPA | ON by default (`enable_logging` defaults to true) (VERIFIED) | Retained "to enhance services, troubleshoot… security". Exact period NOT VERIFIED | Own-model training on API data NOT VERIFIED | Zero Retention Mode for select Enterprise only (VERIFIED). NSH does not qualify / does not send it | Exact deadlines NOT VERIFIED | Processor role supports it; DPA acceptance NOT VERIFIED | CANDIDATE YES | CANDIDATE (likely exempt if DPA applies) | NO: logging on, so not ephemeral | VERIFIED (logging/ZRM) | elevenlabs.io/docs/api-reference/text-to-speech/convert; /docs/eleven-api/resources/zero-retention-mode; /privacy-policy (Oct 9 2026); /dpa (Apr 8 2026) | Confirm DPA accepted; ask about training and retention period |
| Google Maps Platform (Places) | Exact lat/long, search term | **Controller–controller** (Maps Terms 4.4(b)) (VERIFIED), not a processor | NOT VERIFIED | NOT VERIFIED | Google's own Privacy Policy applies; independent use not excluded | None found | None per request | Service-provider exemption NOT supported (controller terms). User-initiated exemption is CANDIDATE (the user taps Find nearby) | CANDIDATE YES | CANDIDATE: YES unless the user-initiated exemption applies | NOT VERIFIED | VERIFIED (role) | cloud.google.com/maps-platform/terms; /maps-controller-terms (v11) | Decide on the user-initiated exemption; Maps Terms require naming Google's Privacy Policy |
| Google Fonts | IP, user agent, referer | Google service; role not stated | IP processed "to respond… and for security" (VERIFIED). Logging/retention NOT VERIFIED | NOT VERIFIED | No profiling / no targeted ads (VERIFIED). No cookies | n/a | n/a | NOT VERIFIED | NOT VERIFIED / OWNER MUST CHECK | NOT VERIFIED / OWNER MUST CHECK | NOT VERIFIED | Partly VERIFIED | developers.google.com/fonts/faq/privacy (undated) | Decide on disclosure, or bundle the fonts later |

Google Play rules (VERIFIED, support.google.com/googleplay/android-developer/answer/10787469, undated): a "service provider" processes data "on behalf of the developer and based on the developer's instructions". The user-initiated exemption needs a specific user action where sharing is expected. Ephemeral means "only stored in memory and retained for no longer than necessary". IP addresses are disclosed "based on their particular usage". There is no blanket IP exemption.

## A. Can now be upgraded to VERIFIED
- ElevenLabs "Processed ephemerally": **NO** (VERIFIED, because logging is on by default).
- Google Maps cannot use the service-provider exemption (VERIFIED controller role).
- Timer records Collected YES and 30-day deletion (already VERIFIED).
Nothing else can be upgraded.

## B. Must remain CANDIDATE
All Shared answers: AI, timer records, ElevenLabs, Maps (user-initiated exemption only). Ephemeral for AI and Maps. Health info and religious beliefs. Guide messages. IP / Fonts. Purchase token. Health Apps category. Target audience.

## C. Unanswered provider questions
1. Lovable: does the DPA cover the Pro plan? Gateway payload logging and retention? Zero-retention option? Readable subprocessor list (the Trust Center list did not load)? Cloud log, IP and backup retention?
2. **Lovable Terms forbid "special or sensitive categories of data" without express permission.** NSH sends recovery-related and faith data. Written permission is needed. **This is a potential blocker.**
3. ElevenLabs: own-model training on API text? Exact retention for text and audio? Is the DPA accepted for this account?
4. Google Maps: Places request and location log retention.
5. Google Fonts: IP retention.

## D. Timer records
Must remain **Shared: CANDIDATE NO / NOT VERIFIED**. The processor wording fits Google's definition, but the DPA page names Business/Enterprise, and Pro coverage is unconfirmed. Lovable also keeps independent rights over "Log Data".

## E. Data deletion question
Not resolved. NSH offers no deletion on request: timer records expire after 30 days, and providers' copies are outside NSH's control. The answer stays CANDIDATE NO, which is OWNER MUST CHECK.

## F. Privacy Policy wording (report only, not changed)
1. Google Maps: Maps Terms require the policy to name Google's Privacy Policy, and Google acts as an independent controller. The current draft may need a link to Google's Privacy Policy and accurate role wording.
2. ElevenLabs: the "possible provider logs" wording is consistent. It could state more precisely that logging is on by default.
3. AI: any wording that implies providers never keep or use data is unsupported. The draft's current claims should be rechecked against "retention not verified".
4. Lovable sensitive-data restriction: this is a legal and contract question, not wording. Resolve it with Lovable before publishing.

STOP. No changes were made.
