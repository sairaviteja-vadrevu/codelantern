SELECT name, team, pay
FROM (
  SELECT name, team, pay,
    dense_rank() OVER (PARTITION BY team ORDER BY pay DESC) AS place
  FROM staff
) ranked
WHERE place = 2;
