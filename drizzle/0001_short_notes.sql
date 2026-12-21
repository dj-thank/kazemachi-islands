CREATE TABLE IF NOT EXISTS harbour_note (
 id TEXT PRIMARY KEY NOT NULL, town INTEGER NOT NULL, sent INTEGER NOT NULL, body TEXT NOT NULL
) WITHOUT ROWID;
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS harbour_note_lane ON harbour_note(town,sent DESC);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS harbour_note_until ON harbour_note(sent);
