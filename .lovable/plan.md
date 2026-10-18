# Timer records (`message_events`) retention — read-only technical plan

Nothing was edited, deleted or published. Approving this plan changes nothing; any database change needs a separate go-ahead.

## 1. Every current dependency (VERIFIED, full-project search of `src/` and `supabase/`)
| Use | Where | Reads/writes | Date range |
|---|---|---|---|
| Timer opens: create record | `logMessageShown`, `src/lib/analytics.functions.ts` line 52; called from `src/routes/hour.tsx` line 82 | INSERT | n/a (new row) |
| Timer left early | `logMessageOutcome` line 78; `hour.tsx` line 87 | UPDATE by `session_id` | only the current timer's row, minutes old |
| Timer finished / next step | `logMessageOutcome`; `src/routes/win.tsx` lines 85, 90 | UPDATE by `session_id` | same timer's row, minutes old |
| Owner stats | `getMessageStats` line 108; `src/routes/admin.tsx` line 69 | SELECT `message, completed, next_action` | `shown_at >= now − 30 days`, max 5,000 rows |

No other reads: no exports, reports, tests, database functions or triggers (the database has none). `src/integrations/supabase/types.ts` only describes the table.

## 2. Does anything need records older than 30 days?
No (VERIFIED). Deleting them changes nothing for users, testers or the owner. The stats screen already ignores them, and updates only touch a timer's own fresh row.

## 3. Recommended technical retention
30 days is enough for the current product. Technically, a small buffer (for example 31 days) would only matter so a record isn't deleted moments before the stats screen counts it. The effect is negligible, so 30 days is fine. No reason found to keep longer. This is technical advice, not legal advice.

## 4. Proposed automatic cleanup
- **How:** a scheduled job inside the database (`pg_cron`). It is available on this database but not switched on (VERIFIED). It must be switched on once.
- **When:** daily at 02:00 UTC.
- **Query:** `DELETE FROM public.message_events WHERE shown_at < now() - interval '30 days';` The existing `shown_at` index makes it cheap.
- **Runs without anyone opening the app:** yes, entirely inside the database.
- **Failure/retry:** if a run fails, nothing is deleted and the next day's run catches up, because it always deletes everything past the cutoff. It's safe to run more than once. Run history is visible in Cloud > Jobs.
- Alternative not recommended: deleting during timer creation (adds work to a user request and depends on traffic).

## 5. Exact files / database objects that would change
- One new migration: switch on `pg_cron` (`CREATE EXTENSION IF NOT EXISTS pg_cron`).
- One scheduled job, `message-events-30d-retention`, holding the statement above.
- No app code, screens or tests in `src/` change. No new database function is needed.

## 6. Security / RLS
- Row security is on and the table has **no policies** (VERIFIED), so app users can't read or delete anything. The app reaches it only through server code with the privileged server key.
- The job runs as the database owner inside the database. It needs no new policies, RLS changes, secrets or public endpoint, and no new server key use.
- No deletion capability is exposed to app users or to any web address.

## 7. Existing records
Yes. The first run (or a one-time manual run of the same statement) removes every record already past 30 days. Today that would be about 65 of 86 records (count only, VERIFIED). Deleted records can't be recovered. Nothing is deleted in this step.

## 8. Tests/checks required
- Before/after counts on a test copy, or with marker rows: a row with `shown_at` 29 days ago remains; a row 31 days ago is deleted. Marker rows are created and removed by the check itself; real rows are never printed.
- Confirm the job is listed in `cron.job` with the right schedule, and its first run shows success in run history.
- Owner stats: sign in on `/admin` and confirm the stats still load with the same 30-day totals.
- Timer: open a timer, then confirm a new row exists by count and `logMessageOutcome` updates it.
- Security: confirm `message_events` still has RLS on and zero policies, and that no app-callable server function deletes rows. Search for `.delete(` on the table.
- Existing `bunx vitest run` stays green. No code changes are expected to affect it.

## 9. Blockers / risks
- `pg_cron` must be switched on first (one migration). If that fails, stop.
- Deleted records are permanent.
- Owner stats will show fewer records only where they were already outside the 30-day window, so nothing visible changes.
- Hosting/request logs elsewhere (outside this table) are not covered and are NOT VERIFIED.
- No blockers found.
