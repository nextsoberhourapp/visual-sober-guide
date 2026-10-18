# Keep timer records for 30 days only

Timer records older than 30 days are deleted automatically. Your owner stats screen keeps working, because it already shows only the last 30 days.

## Pre-checks (done, read-only)
- The scheduler (`pg_cron`) is available on this database but **not switched on yet**. Turning it on is the first step below. It changes no tables, data or security rules.
- The cleanup targets only `public.message_events`.
- No security-rule changes needed. The job runs inside the database, and the table stays server-only as it is now.
- 65 records are currently older than 30 days and would be deleted.

## What changes
1. **Turn on the database scheduler** (`pg_cron`). If this fails, stop and report.
2. **Daily cleanup** at 02:00 UTC: delete timer records where `shown_at < now() - interval '30 days'`.
3. **Apply it now** by running the same cleanup once. Deleted records can't be recovered.
4. **Check:** confirm the daily job exists. Report only how many records were deleted and the date of the oldest one left. Record contents are never shown.

## What stays the same
AGENTS.md and all other project docs, the Privacy Policy, app code, screens, billing, Android, packages and Play Console stay as they are. Nothing is published, deployed or built. The live app shares this database, so the cleanup also covers live records, which is the goal.

## Factual wording for the Privacy Policy later (not added now)
"The timer table has no name, email, account ID, device ID or IP-address column. Each timer gets a new random session ID that is never reused. Records are deleted automatically after 30 days."

## Technical notes
- `CREATE EXTENSION IF NOT EXISTS pg_cron;` via migration.
- `cron.schedule('message-events-30d-retention', '0 2 * * *', $$DELETE FROM public.message_events WHERE shown_at < now() - interval '30 days';$$)`. Safe to run more than once.
- One-time run of the same statement through the data tool, then a count/min(shown_at) read and a read of `cron.job` to confirm the schedule.
