# 30-day timer record retention (approved with two corrections)

Only database objects change. No project files, AGENTS.md or other docs, app code, Privacy Policy, billing, packages, Android or Play Console. Nothing is published.

## Safeguards, checked before anything is deleted
- The scheduler (`pg_cron`) is available. It is currently switched off and will be switched on first. If that fails, stop.
- The delete targets only `public.message_events`.
- The condition is exactly `shown_at < now() - interval '30 days'`.
- No security rule or policy changes. The job runs inside the database; the table keeps row security on, with no policies.
- If any project file turns out to be needed, or broader permissions are required, stop and report before deleting.

## Steps
1. Switch on `pg_cron` (migration: `CREATE EXTENSION IF NOT EXISTS pg_cron;`).
2. Create the daily job `message-events-30d-retention`, schedule `0 2 * * *`: `DELETE FROM public.message_events WHERE shown_at < now() - interval '30 days';`
3. Run the same statement once now. This permanently deletes about 65 records.
4. Confirm the job is listed in `cron.job`.
5. Confirm no record older than 30 days remains. Report only the number deleted and the oldest remaining `shown_at` date, never record contents.

## Factual wording for a later Privacy Policy (not edited now)
"Timer activity records include the message shown, activity name, timer length, completion status and next-step choice. These records do not contain a name, email address, account ID or device ID in the timer table. A new random session identifier is created for each timer. Timer records are retained for 30 days and then automatically deleted."

Notes: the records can be recovery-related by context. Hosting and request logs are separate and not verified.
