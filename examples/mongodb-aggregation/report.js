import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.MONGO_URL ?? 'mongodb://localhost:27017')
const loans = client.db('school').collection('loans')

export async function prepare() {
  // $match and $sort can use an index, but only at the start of the pipeline
  await loans.createIndex({ back: 1, taken: 1 })
}

// Who has had their books the longest?
export function longestOut(limit = 10) {
  return loans.aggregate([
    { $match: { back: null } },
    { $sort: { taken: 1 } },
    { $limit: limit },
    // Only now look up the names: for ten loans, not for all of them
    { $lookup: { from: 'pupils', localField: 'pupil_id', foreignField: '_id', as: 'pupil' } },
    { $unwind: '$pupil' },
    { $project: { _id: 0, name: '$pupil.name', book: 1, taken: 1 } },
  ]).toArray()
}

export function booksByTower() {
  return loans.aggregate([
    { $lookup: { from: 'pupils', localField: 'pupil_id', foreignField: '_id', as: 'pupil' } },
    { $unwind: '$pupil' },
    { $group: { _id: '$pupil.tower', loans: { $sum: 1 } } },
    { $sort: { loans: -1, _id: 1 } },
  ]).toArray()
}
