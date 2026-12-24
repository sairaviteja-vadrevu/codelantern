-- Look first: which emails are there more than once?
SELECT lower(email), count(*)
FROM users
GROUP BY lower(email)
HAVING count(*) > 1;

-- Keep the oldest one of each, and delete the others
DELETE FROM users a
USING users b
WHERE lower(a.email) = lower(b.email) AND a.id > b.id;

-- And make sure that it never happens again
CREATE UNIQUE INDEX ON users (lower(email));
