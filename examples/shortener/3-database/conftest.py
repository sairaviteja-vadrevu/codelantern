# pytest reads this file first
import os

# Tests empty the tables, so they get a database of their own
os.environ['DATABASE_URL'] = os.environ.get(
    'TEST_DATABASE_URL', 'postgresql://postgres:dev@localhost:5432/links_test')

import pytest
from fastapi.testclient import TestClient

from db import pool
from main import app


# Starts the app once, for all the tests
@pytest.fixture(scope='session')
def running():
    with TestClient(app):
        yield


# Every test begins with empty tables and a fresh browser
@pytest.fixture
def client(running):
    with pool.connection() as db:
        db.execute('TRUNCATE links')
    return TestClient(app, follow_redirects=False)
