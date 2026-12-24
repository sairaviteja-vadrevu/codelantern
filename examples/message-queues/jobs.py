import os

from psycopg.rows import dict_row
from psycopg.types.json import Jsonb
from psycopg_pool import ConnectionPool

pool = ConnectionPool(
    os.environ['DATABASE_URL'], min_size=1, max_size=10,
    kwargs={'row_factory': dict_row}, open=True,
)
MAX_TRIES = 5


# Pass the connection of an open transaction, and the job is saved
# together with the order: both, or neither.
def add(kind, data, db=None):
    if db is None:
        with pool.connection() as db:
            return add(kind, data, db)
    db.execute('INSERT INTO jobs (kind, data) VALUES (%s, %s)', (kind, Jsonb(data)))


# Take the oldest job and hide it from the others for one minute.
# If this worker crashes, the job shows up again by itself.
def take():
    with pool.connection() as db:
        return db.execute(
            '''UPDATE jobs SET tries = tries + 1, run_at = now() + interval '1 minute'
               WHERE id = (
                 SELECT id FROM jobs
                 WHERE done_at IS NULL AND run_at <= now() AND tries < %s
                 ORDER BY run_at, id
                 LIMIT 1
                 FOR UPDATE SKIP LOCKED  -- two workers never take the same one
               )
               RETURNING id, kind, data, tries''',
            (MAX_TRIES,),
        ).fetchone()


def done(job):
    with pool.connection() as db:
        db.execute('UPDATE jobs SET done_at = now() WHERE id = %s', (job['id'],))


# Try again later: after 2 seconds, then 4, then 8…
def failed(job, err):
    with pool.connection() as db:
        db.execute(
            '''UPDATE jobs SET error = %s, run_at = now() + %s * interval '1 second'
               WHERE id = %s''',
            (str(err), 2 ** job['tries'], job['id']),
        )
