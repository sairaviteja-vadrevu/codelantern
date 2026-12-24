"""The Python side of the database lessons. SQL runs on the server in DATABASE_URL, MongoDB on mongomock."""
import importlib.util
import os
from datetime import date, datetime
from pathlib import Path

import mongomock
import pymongo
import pytest

root = Path(__file__).parents[2]


def load(path):
    spec = importlib.util.spec_from_file_location(path.replace('/', '_'), root / f'{path}.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def sql(path, check):
    m = load(path)
    try:
        check(m)
    finally:
        m.pool.close()


def test_all(monkeypatch):
    if 'DATABASE_URL' in os.environ:
        def loans(m):
            assert [(r['name'], r['title']) for r in m.books_out()] == [('Tobin', 'Cakes that fly'), ('Mira', 'The quiet night')]
            assert m.tower('East') == [{'name': 'Juno', 'title': None}]
            assert m.tower('South') == [{'name': 'Tobin', 'title': 'Cakes that fly'}]

        def report(m):
            got = m.loans_by_month(date(2026, 8, 1), date(2026, 10, 1))
            assert got == [{'month': '2026-08', 'loans': 0, 'still_out': 0}, {'month': '2026-09', 'loans': 2, 'still_out': 1}, {'month': '2026-10', 'loans': 2, 'still_out': 1}]

        def users(m):
            made = m.sign_up('Py@moonwell.example')
            with pytest.raises(ValueError, match='already'):
                m.sign_up('py@Moonwell.example')
            assert m.find('PY@moonwell.example') == made
            assert m.find('ghost') is None

        sql('sql-joins/loans', loans)
        sql('sql-grouping/report', report)
        sql('sql-indexes/users', users)

    monkeypatch.setattr(pymongo, 'MongoClient', mongomock.MongoClient)
    m = load('mongodb/pupils')
    m.prepare()
    mira = m.add('Mira', 'mira@moonwell.example')
    m.add('Juno', 'juno@moonwell.example')
    with pytest.raises(ValueError, match='already'):
        m.add('Mira 2', 'mira@moonwell.example')
    m.join_club(mira, 'stars')
    m.join_club(mira, 'stars')
    assert m.db.pupils.find_one({'name': 'Mira'})['clubs'] == ['stars']
    assert m.members('stars') == [{'name': 'Mira'}]
    with pytest.raises(LookupError):
        m.join_club('0' * 24, 'stars')

    r = load('mongodb-aggregation/report')
    r.prepare()
    r.db.pupils.insert_many([{'_id': 1, 'name': 'Mira', 'tower': 'North'}, {'_id': 2, 'name': 'Tobin', 'tower': 'South'}])
    day = lambda n: datetime(2026, 9, n)
    r.db.loans.insert_many([
        {'pupil_id': 1, 'book': 'Old maps', 'taken': day(9), 'back': None}, {'pupil_id': 2, 'book': 'Cakes that fly', 'taken': day(3), 'back': None},
        {'pupil_id': 2, 'book': 'The quiet night', 'taken': day(1), 'back': day(2)},
    ])
    assert r.longest_out(1) == [{'name': 'Tobin', 'book': 'Cakes that fly', 'taken': day(3)}]
    assert len(r.longest_out()) == 2
    assert r.books_by_tower() == [{'_id': 'South', 'loans': 2}, {'_id': 'North', 'loans': 1}]
