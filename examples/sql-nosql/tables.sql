CREATE TABLE pupils (
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL UNIQUE
);

CREATE TABLE loans (
  id        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  pupil_id  bigint NOT NULL REFERENCES pupils,  -- must be a real pupil
  book      text NOT NULL,
  back_on   date                                -- empty: not back yet
);
CREATE INDEX ON loans (pupil_id);

INSERT INTO pupils (name) VALUES ('Mira'), ('Tobin'), ('Juno');
INSERT INTO loans (pupil_id, book, back_on) VALUES
  (1, 'Stars', '2026-11-02'), (2, 'Cakes', NULL), (2, 'Pens', NULL);

-- Who still has books, and how many? Two tables, one question.
SELECT pupils.name, count(*) AS books
FROM pupils
JOIN loans ON loans.pupil_id = pupils.id
WHERE loans.back_on IS NULL
GROUP BY pupils.name;
