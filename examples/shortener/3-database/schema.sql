CREATE TABLE IF NOT EXISTS links (
  code        text PRIMARY KEY,  -- no two links can share one
  url         text NOT NULL,
  created_at  timestamptz NOT NULL DEFAULT now()
);
