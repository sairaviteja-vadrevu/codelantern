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
        db.execute('TRUNCATE links, users, sessions')
    return TestClient(app, follow_redirects=False)


@pytest.fixture
def login(client):
    # Makes a person and hands back a browser that is logged in as them
    def as_person(name):
        person = {'name': name, 'password': f'the {name} password'}
        browser = TestClient(app, follow_redirects=False)
        assert browser.post('/api/signup', json=person).status_code == 201
        assert browser.post('/api/login', json=person).status_code == 200
        return browser
    return as_person
