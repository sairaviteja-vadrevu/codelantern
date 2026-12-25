"""PGlite is one session behind many connections, so they would share their prepared statements. Switch those off.
Only for the tests: a real PostgreSQL keeps them apart."""
import psycopg

connect = psycopg.Connection.connect.__func__


@classmethod
def without_prepared(cls, *args, **more):
    return connect(cls, *args, **{**more, 'prepare_threshold': None})


psycopg.Connection.connect = without_prepared
