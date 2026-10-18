# Keep timer records for 30 days only

Timer records older than 30 days are deleted automatically. Your owner stats screen keeps working, because it already shows only the last 30 days.

## What changes
1. **Daily cleanup.** Once a day (02:00 UTC), the database deletes timer records started more than 30 days ago. This runs inside the database: no app code, screens or buttons change.
2. **Apply it to existing records now.** Run the same cleanup once right away. Of today's 86 records (Aug 23 to Oct 14), every record started before Sep 18 is deleted. That can't be undone.
3. **Check.** Afterwards, confirm the oldest remaining record is 30 days old or newer, and that the daily job is scheduled. Only counts and dates are read, never record contents.

## What stays the same
- What a timer records, the stats screen, the Delete Everything button (still clears only the phone), the Privacy Policy, billing, Android, packages and everything else.
- Nothing is published. The cleanup runs in the shared database, so it affects the live app's records too, which is the goal.

## For the Privacy Policy later
Wording based on this change (not added yet): "Anonymous timer records (the message shown, the activity name, the length, and how the timer ended) are kept for 30 days and then deleted automatically. They are not linked to you or your device. Delete everything on this device clears your phone; these anonymous records expire on their own."

## Technical notes
- A `pg_cron` job named `message-events-30d-retention`, schedule `0 2 * * *`, runs `DELETE FROM public.message_events WHERE shown_at < now() - interval '30 days';`. It's safe to run again and only deletes old rows.
- One-time run of the same statement through the data tool.
- If `pg_cron` isn't enabled on this database, stop and report before choosing another approach.
- Afterwards, record one line in `AGENTS.md`: timer records expire after a fixed period through a database job, because they serve only short-term stats.
