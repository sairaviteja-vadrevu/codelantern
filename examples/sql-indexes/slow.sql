-- 1. Look first. ANALYZE really runs the query, and says where the time went
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders WHERE customer_id = 42 AND status = 'open';

-- 2. Add an index. CONCURRENTLY lets people keep writing while it is built
CREATE INDEX CONCURRENTLY orders_open
ON orders (customer_id)
WHERE status = 'open'; -- a partial index: small, because most orders are closed

-- 3. Look again. "Seq Scan" should be gone
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM orders WHERE customer_id = 42 AND status = 'open';

-- Which indexes does nobody use? They only make writing slower
SELECT indexrelname, idx_scan
FROM pg_stat_user_indexes
ORDER BY idx_scan;
