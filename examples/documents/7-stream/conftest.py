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


# Makes a person and hands back a browser that is logged in as them
@pytest.fixture
def login(running):
    with pool.connection() as db:
        db.execute('TRUNCATE users, sessions, documents, parts, questions')

    def as_person(name):
        person = {'name': name, 'password': f'the {name} password'}
        browser = TestClient(app)
        assert browser.post('/api/signup', json=person).status_code == 201
        assert browser.post('/api/login', json=person).status_code == 200
        return browser
    return as_person


@pytest.fixture
def client(login):
    return login('mira')


# A pretend model. It costs nothing, and we can read what it was asked.
@pytest.fixture(autouse=True)
def asked(monkeypatch):
    questions = []

    async def stream(rules, question):
        questions.append(question)
        yield 'At '
        yield 'nine [1].'
    monkeypatch.setattr(model, 'stream', stream)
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
