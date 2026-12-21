CREATE TABLE IF NOT EXISTS owner_lock (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  subject TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS editions (
  revision INTEGER PRIMARY KEY,
  action TEXT NOT NULL UNIQUE,
  published INTEGER NOT NULL CHECK (published IN (0, 1)),
  stamp BIGINT NOT NULL,
  document TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS published_index ON editions (published, revision);

CREATE TABLE IF NOT EXISTS inquiries (
  id TEXT PRIMARY KEY NOT NULL,
  stamp BIGINT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  topic TEXT NOT NULL,
  message TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'New'
    CHECK (state IN ('New', 'Read', 'Replied', 'Archived'))
);
CREATE INDEX IF NOT EXISTS received ON inquiries (stamp);

CREATE TABLE IF NOT EXISTS limits (
  key TEXT PRIMARY KEY NOT NULL,
  n INTEGER NOT NULL,
  expiry BIGINT NOT NULL
);
CREATE INDEX IF NOT EXISTS expiration ON limits (expiry);
