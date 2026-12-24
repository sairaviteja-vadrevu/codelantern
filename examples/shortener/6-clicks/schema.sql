CREATE TABLE IF NOT EXISTS links (
  code        text PRIMARY KEY,  -- no two links can share one
  url         text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);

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

-- The links table is there already, so change it
ALTER TABLE links ADD COLUMN IF NOT EXISTS owner_id bigint REFERENCES users (id);
CREATE INDEX IF NOT EXISTS links_by_owner ON links (owner_id, created_at DESC);

ALTER TABLE links ADD COLUMN IF NOT EXISTS clicks bigint NOT NULL DEFAULT 0;
