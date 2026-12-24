import { MongoClient, ObjectId } from 'mongodb'

// One client for the whole app. It keeps its own pool of connections
const client = new MongoClient(process.env.MONGO_URL ?? 'mongodb://localhost:27017')
const pupils = client.db('school').collection('pupils')

// Run this once, when the app starts
export async function prepare() {
  await pupils.createIndex({ email: 1 }, { unique: true })
  await pupils.createIndex({ clubs: 1 })
}

export async function add(name, email) {
  try {
    const done = await pupils.insertOne({ name, email, clubs: [], trunk: [] })
    return done.insertedId.toString()
  } catch (err) {
    // 11000 is what MongoDB says when a unique index is broken
    if (err.code === 11000) throw new Error('There is already a pupil with this email')
    throw err
  }
}

// Safe to send twice: a club is never in the list two times
export async function joinClub(pupilId, club) {
  const done = await pupils.updateOne({ _id: new ObjectId(pupilId) }, { $addToSet: { clubs: club } })
  if (done.matchedCount === 0) throw new Error('No such pupil')
}

export function members(club) {
  return pupils.find({ clubs: club }, { projection: { name: 1, _id: 0 } }).sort({ name: 1 }).toArray()
}
