import os

from bson import ObjectId
from pymongo import MongoClient
from pymongo.errors import DuplicateKeyError

# One client for the whole app. It keeps its own pool of connections
db = MongoClient(os.environ.get('MONGO_URL', 'mongodb://localhost:27017')).school


# Run this once, when the app starts
def prepare():
    db.pupils.create_index('email', unique=True)
    db.pupils.create_index('clubs')


def add(name: str, email: str):
    try:
        done = db.pupils.insert_one({'name': name, 'email': email, 'clubs': [], 'trunk': []})
    except DuplicateKeyError:
        raise ValueError('There is already a pupil with this email') from None
    return str(done.inserted_id)


# Safe to send twice: a club is never in the list two times
def join_club(pupil_id: str, club: str):
    done = db.pupils.update_one({'_id': ObjectId(pupil_id)}, {'$addToSet': {'clubs': club}})
    if done.matched_count == 0:
        raise LookupError('No such pupil')


def members(club: str):
    return list(db.pupils.find({'clubs': club}, {'name': 1, '_id': 0}).sort('name'))
