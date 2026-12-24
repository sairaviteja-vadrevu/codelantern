CREATE TABLE pupils (
  id    int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL,
  tower text NOT NULL
);

CREATE TABLE books (
  id    int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL
);

-- A loan ties the two together. Each number must exist over there
CREATE TABLE loans (
  id       int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pupil_id int NOT NULL REFERENCES pupils (id),
  book_id  int NOT NULL REFERENCES books (id),
  taken    date NOT NULL DEFAULT current_date,
  back     date
);

-- PostgreSQL does not make an index for a REFERENCES column
CREATE INDEX ON loans (pupil_id);
CREATE INDEX ON loans (book_id);

INSERT INTO pupils (name, tower) VALUES ('Mira', 'North'), ('Tobin', 'South'), ('Juno', 'East');
INSERT INTO books (title) VALUES ('Old maps'), ('Cakes that fly'), ('The quiet night');
INSERT INTO loans (pupil_id, book_id, taken, back) VALUES
  (1, 1, '2026-09-03', '2026-09-20'), (2, 2, '2026-09-05', NULL),
  (1, 3, '2026-10-01', NULL), (2, 1, '2026-10-06', '2026-10-19');
