import os

from pymongo import MongoClient

db = MongoClient(os.environ.get('MONGO_URL', 'mongodb://localhost:27017')).school


def prepare():
    # $match and $sort can use an index, but only at the start of the pipeline
    db.loans.create_index([('back', 1), ('taken', 1)])


# Who has had their books the longest?
def longest_out(limit: int = 10):
    return list(db.loans.aggregate([
        {'$match': {'back': None}},
        {'$sort': {'taken': 1}},
        {'$limit': limit},
        # Only now look up the names: for ten loans, not for all of them
        {'$lookup': {'from': 'pupils', 'localField': 'pupil_id', 'foreignField': '_id', 'as': 'pupil'}},
        {'$unwind': '$pupil'},
        {'$project': {'_id': 0, 'name': '$pupil.name', 'book': 1, 'taken': 1}},
    ]))


def books_by_tower():
    return list(db.loans.aggregate([
        {'$lookup': {'from': 'pupils', 'localField': 'pupil_id', 'foreignField': '_id', 'as': 'pupil'}},
        {'$unwind': '$pupil'},
        {'$group': {'_id': '$pupil.tower', 'loans': {'$sum': 1}}},
        {'$sort': {'loans': -1, '_id': 1}},
    ]))
