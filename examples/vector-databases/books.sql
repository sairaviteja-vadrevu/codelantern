CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE books (
  id      bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title   text    NOT NULL,
  secret  boolean NOT NULL DEFAULT false,
  meaning vector(384) NOT NULL  -- as many numbers as your model gives
);

-- The map with lines between neighbours
CREATE INDEX books_meaning ON books USING hnsw (meaning vector_cosine_ops);
