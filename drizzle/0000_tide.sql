CREATE TABLE harbour_seat (
  id TEXT PRIMARY KEY NOT NULL,
  town INTEGER NOT NULL CHECK(town BETWEEN 0 AND 500),
  x INTEGER NOT NULL,
  z INTEGER NOT NULL,
  state TEXT NOT NULL,
  signal INTEGER NOT NULL,
  ribbon TEXT,
  touched INTEGER NOT NULL
) WITHOUT ROWID;
--> statement-breakpoint
CREATE INDEX harbour_town ON harbour_seat(town, touched);
--> statement-breakpoint
CREATE INDEX harbour_activity ON harbour_seat(touched);
--> statement-breakpoint
CREATE INDEX harbour_meeting ON harbour_seat(ribbon,touched,town) WHERE ribbon IS NOT NULL;
--> statement-breakpoint
CREATE TABLE harbour_stamp (
  day TEXT NOT NULL,
  town INTEGER NOT NULL CHECK(town BETWEEN 0 AND 500),
  artist TEXT NOT NULL,
  lit INTEGER NOT NULL,
  PRIMARY KEY(day, town, artist)
) WITHOUT ROWID;
--> statement-breakpoint
CREATE TABLE harbour_book (
  owner TEXT PRIMARY KEY NOT NULL,
  rev INTEGER NOT NULL,
  saved INTEGER NOT NULL,
  page TEXT NOT NULL
) WITHOUT ROWID;
--> statement-breakpoint
CREATE TABLE harbour_crew (
  voyage INTEGER NOT NULL,
  artist TEXT NOT NULL,
  number INTEGER NOT NULL,
  lit INTEGER NOT NULL,
  PRIMARY KEY(voyage, artist)
) WITHOUT ROWID;
--> statement-breakpoint
CREATE UNIQUE INDEX harbour_manifest ON harbour_crew(voyage, number);
