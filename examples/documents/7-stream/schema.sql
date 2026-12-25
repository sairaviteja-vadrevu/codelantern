CREATE TABLE IF NOT EXISTS documents (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name        text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

-- A document is cut into parts of a few paragraphs
CREATE TABLE IF NOT EXISTS parts (
  document_id  bigint NOT NULL REFERENCES documents (id) ON DELETE CASCADE,
  place        int  NOT NULL,  -- first, second, third part
  text         text NOT NULL,
  PRIMARY KEY (document_id, place)
);

CREATE EXTENSION IF NOT EXISTS vector;
ALTER TABLE parts ADD COLUMN IF NOT EXISTS meaning vector(384);

-- The documents that wait are the queue for the worker
ALTER TABLE documents
  ADD COLUMN IF NOT EXISTS status     text NOT NULL DEFAULT 'ready',  -- waiting, ready, failed
  ADD COLUMN IF NOT EXISTS file       bytea,  -- only until the parts are made
  ADD COLUMN IF NOT EXISTS tries      int NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS try_after  timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS error      text;
ALTER TABLE parts ADD COLUMN IF NOT EXISTS page int;
CREATE INDEX IF NOT EXISTS documents_waiting ON documents (try_after) WHERE status = 'waiting';

CREATE TABLE IF NOT EXISTS users (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name      text NOT NULL UNIQUE,
  password  text NOT NULL  -- the hash, never the password
);

CREATE TABLE IF NOT EXISTS sessions (
  badge_hash  text PRIMARY KEY,
  user_id     bigint NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  ends_at     timestamptz NOT NULL
);

-- Documents from before have no owner, so nobody sees them any more
ALTER TABLE documents ADD COLUMN IF NOT EXISTS owner_id bigint REFERENCES users (id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS documents_by_owner ON documents (owner_id, id DESC);

-- One row for each question, to count them. Not the words: they are private.
CREATE TABLE IF NOT EXISTS questions (
  user_id   bigint NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  asked_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS questions_by_time ON questions (asked_at);
