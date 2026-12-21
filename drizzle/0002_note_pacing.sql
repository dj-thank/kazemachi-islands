ALTER TABLE harbour_note ADD COLUMN writer TEXT;
--> statement-breakpoint
ALTER TABLE harbour_note ADD COLUMN motif TEXT;
--> statement-breakpoint
CREATE INDEX harbour_note_writer ON harbour_note(writer,sent DESC);
--> statement-breakpoint
CREATE INDEX harbour_note_echo ON harbour_note(town,motif,sent DESC);
