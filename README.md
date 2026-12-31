# Apex TOTD

Shows a full-screen "Thought of the Day" welcome popup once per login in the ERPNext desk.
Thoughts are stored in the **Daily Thought** DocType (one record per date).

## Daily thoughts for 2027

Installing Apex TOTD creates one Daily Thought for each day of 2027 from
the bundled CSV. No manual import is required. Existing sites receive the
same data once on the first bench migrate after upgrading. Dates that
already have a record are skipped, even if the record is disabled.

System Managers can edit or disable individual entries in Daily Thought.
Dates outside 2027 can be added manually or through Data Import.
