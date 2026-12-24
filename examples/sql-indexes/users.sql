CREATE TABLE users (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  email text NOT NULL
);

-- Quick to search, and nobody can sign up twice.
-- lower() makes Mira@… and mira@… the same person
CREATE UNIQUE INDEX users_email ON users (lower(email));
