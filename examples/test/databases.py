"""Makes the empty databases that the tests need. Run it once:
   TEST_DATABASE_URL=postgresql://postgres:dev@localhost:5432/links_test .venv/bin/python test/databases.py"""
import os

import psycopg

base, _, name = os.environ['TEST_DATABASE_URL'].rpartition('/')
with psycopg.connect(f'{base}/postgres', autocommit=True) as db:
    for end in ['3', '4', '5', '6', '7', '8', 'jobs']:
        if not db.execute('SELECT 1 FROM pg_database WHERE datname = %s', (f'{name}_{end}',)).fetchone():
            db.execute(f"CREATE DATABASE {name}_{end} ENCODING 'UTF8' TEMPLATE template0")
