<!-- act:default -->
# Recurring tasks

Tasks that come back after a number of days. At a session start the assistant names each one that is due
(at most once a day); the skill or you record a run with `python .act/scripts/recurring.py done <task>`,
which sets the last run to today and the next due day to today plus the interval. A new row:
`python .act/scripts/recurring.py add <task> <days>`. You may edit the table by hand: keep the four
columns and write days as `YYYY-MM-DD`; a script reads the rows, so task names and dates stay as they are
when the text is translated. Delete a row to stop a reminder.

| Task | Every (days) | Last run | Next due |
| --- | --- | --- | --- |
| act-doctor | 14 | - | 2026-12-21 |
| act-audit-docs | 30 | - | 2027-01-06 |
| act-security | 90 | - | 2027-03-15 |
