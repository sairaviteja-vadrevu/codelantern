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
