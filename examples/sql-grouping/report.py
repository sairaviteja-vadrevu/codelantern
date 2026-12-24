import os
from datetime import date

from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

pool = ConnectionPool(
    os.environ['DATABASE_URL'], min_size=1, max_size=10,
    kwargs={'row_factory': dict_row}, open=True,
)


# One line for each month, also for months in which nothing happened.
def loans_by_month(first: date, last: date):
    with pool.connection() as db:
        return db.execute(
            '''SELECT to_char(m, 'YYYY-MM') AS month,
                      count(l.id)::int AS loans,
                      (count(l.id) FILTER (WHERE l.back IS NULL))::int AS still_out
               FROM generate_series(%s::date, %s::date, interval '1 month') m
               LEFT JOIN loans l ON l.taken >= m AND l.taken < m + interval '1 month'
               GROUP BY m
               ORDER BY m''',
            (first, last),
        ).fetchall()
