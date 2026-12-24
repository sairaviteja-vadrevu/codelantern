import os
from pathlib import Path

from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

# A pool keeps a few connections open and lends them out
pool = ConnectionPool(
    os.environ.get('DATABASE_URL', 'postgresql://postgres:dev@localhost:5432/links'),
    kwargs={'row_factory': dict_row}, open=False,
)


def create_tables():
    with pool.connection() as db:
        # Two servers may start at once. This makes the second one wait.
        db.execute('SELECT pg_advisory_xact_lock(1)')
        db.execute(Path(__file__).with_name('schema.sql').read_text())
