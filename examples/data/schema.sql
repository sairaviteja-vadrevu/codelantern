CREATE TABLE accounts (
  id      bigint PRIMARY KEY,
  owner   text NOT NULL,
  balance integer NOT NULL CHECK (balance >= 0) -- the last line of defence
);

CREATE TABLE orders (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  account_id  bigint NOT NULL REFERENCES accounts (id),
  item        text NOT NULL
);

-- We always ask for one person's orders, newest first
CREATE INDEX ON orders (account_id, id DESC);
