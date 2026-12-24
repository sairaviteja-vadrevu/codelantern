-- Everyone who has never ordered anything
SELECT a.id, a.owner
FROM accounts a
WHERE NOT EXISTS (
  SELECT 1 FROM orders o WHERE o.account_id = a.id
)
ORDER BY a.id;
