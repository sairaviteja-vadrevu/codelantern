# pytest reads this file first
import os
import re
import zlib

# Tests empty the tables, so they get a database of their own
os.environ['DATABASE_URL'] = os.environ.get(
    'TEST_DATABASE_URL', 'postgresql://postgres:dev@localhost:5433/docs_test')

import pytest
from fastapi.testclient import TestClient

import library
import model
import worker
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


# Pretend meanings: texts with the same words get close numbers
def pretend_embed(texts):
    def numbers(text):
        found = [0.01] * 384
        for word in re.findall(r'\w{4,}', text.lower()):
            found[zlib.crc32(word.encode()) % 384] += 1
        return found
    return [numbers(text) for text in texts]


@pytest.fixture(autouse=True)
def no_real_embeddings(monkeypatch):
    monkeypatch.setattr(library, 'embed', pretend_embed)
    monkeypatch.setattr(worker, 'embed', pretend_embed)
