# pytest reads this file first
import os

# Tests empty the tables, so they get a database of their own
os.environ['DATABASE_URL'] = os.environ.get(
    'TEST_DATABASE_URL', 'postgresql://postgres:dev@localhost:5433/docs_test')

import pytest
from fastapi.testclient import TestClient

import model
from db import pool
from main import app


# Starts the app once, for all the tests
@pytest.fixture(scope='session')
def running():
    with TestClient(app):
        yield


@pytest.fixture
def client(running):
    with pool.connection() as db:
        db.execute('TRUNCATE documents, parts')
    return TestClient(app)


# A pretend model. It costs nothing, and we can read what it was asked.
@pytest.fixture(autouse=True)
def asked(monkeypatch):
    questions = []

    def ask(rules, question):
        questions.append(question)
        return 'At nine.'
    monkeypatch.setattr(model, 'ask', ask)
    return questions
