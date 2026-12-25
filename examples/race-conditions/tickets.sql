CREATE TABLE shows (
  id         bigint PRIMARY KEY,
  seats_left int NOT NULL CHECK (seats_left >= 0)
);
CREATE TABLE tickets (
  show_id bigint NOT NULL REFERENCES shows (id),
  buyer   text   NOT NULL,
  PRIMARY KEY (show_id, buyer)
);
INSERT INTO shows VALUES (1, 5);
