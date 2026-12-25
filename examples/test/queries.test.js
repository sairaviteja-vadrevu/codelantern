import test from 'node:test'
import assert from 'node:assert/strict'
import { load } from './helpers.js'
import { asks } from '../../src/data/queries.ts'

const all = Object.entries(asks)
const get = (slug, id) => asks[slug].list.find((a) => a.id === id)

test('every question for a database is complete', () => {
  for (const [slug, { list, line, first }] of all) {
    assert.ok(line && first && list.length >= 4, slug)
    assert.equal(new Set(list.map((a) => a.id)).size, list.length)
    for (const a of list) assert.ok(a.hints.length >= 2 && a.story.length && a.uses.length && a.cost, `${slug}/${a.id}`)
  }
})
test('PostgreSQL: every solution is right, and likely mistakes are found', async () => {
  const { askSql } = await load('../src/ui/ask-sql.ts', { bundle: true })
  const { PGlite } = await import('@electric-sql/pglite')
  const { vector } = await import('@electric-sql/pglite-pgvector')
  const db = await PGlite.create({ extensions: { vector } })
  for (const [slug, set] of all) if (set.db === 'sql') {
    assert.ok((await askSql(db, set.first, undefined, set.big, set.onShelf)).mine.rows.length, slug)
    for (const a of set.list) {
      const r = await askSql(db, a.solution, a, a.big, set.onShelf)
      assert.equal(r.ok, true, `${slug}/${a.id}: ${JSON.stringify(r)}`)
    }
  }
  const wrong = async (slug, id, sql, note) => { const r = await askSql(db, sql, get(slug, id), undefined, asks[slug].onShelf); assert.equal(r.ok, false, `${id}: ${sql}`); if (note) assert.match(r.note, note) }
  await wrong('sql-joins', 'north', "SELECT name, year FROM pupils WHERE tower = 'North' ORDER BY year", /order/)
  await wrong('sql-joins', 'north', "SELECT name FROM pupils WHERE tower = 'North'", /1 column\./)
  await wrong('sql-joins', 'never', "SELECT 'The quiet night'", /can change/)
  await wrong('sql-joins', 'everyone', 'SELECT p.name, b.title FROM pupils p LEFT JOIN loans l ON l.pupil_id = p.id LEFT JOIN books b ON b.id = l.book_id WHERE l.back IS NULL')
  await wrong('sql-grouping', 'zeros', 'SELECT p.name, count(*) FROM pupils p LEFT JOIN loans l ON l.pupil_id = p.id GROUP BY p.id')
  await wrong('sql-indexes', 'by-pupil', 'SELECT 1', /no new index/)
  await wrong('sql-indexes', 'by-pupil', 'CREATE INDEX ON visits (place)', /every row/)
  await wrong('sql-indexes', 'newest', 'CREATE INDEX ON visits (pupil_id)', /sort/)
  await wrong('sql-indexes', 'small-letters', 'CREATE INDEX ON visits (email)', /every row/)
  await wrong('sql-indexes', 'one-day', "SELECT id, place FROM visits WHERE at::date = '2026-08-01'", /every row/)
  await wrong('sql-joins', 'north', '-- nothing', /first/)
  await wrong('vector-databases', 'about-time', "SELECT title FROM shelf ORDER BY meaning <=> '[1, 0, 0]' DESC LIMIT 3")
  await wrong('vector-databases', 'may-read', get('vector-databases', 'about-time').solution)
  await wrong('vector-databases', 'may-read', `SELECT title FROM (${get('vector-databases', 'about-time').solution.replace('title', '*').replace(';', '')}) x WHERE NOT secret`)
  await wrong('vector-databases', 'about-time', "SELECT unnest(ARRAY['Clocks and how to mend them', 'The secret of the clock tower', 'The sand in the hourglass'])", /can change/)
  await wrong('vector-databases', 'more-like-this', "SELECT title FROM shelf WHERE id IN (3, 2)")
  // Other good ways are right too
  const right = async (slug, id, sql) => assert.equal((await askSql(db, sql, get(slug, id))).ok, true, id)
  await right('sql-joins', 'never', 'SELECT title FROM books b WHERE NOT EXISTS (SELECT 1 FROM loans WHERE book_id = b.id)')
  await right('sql-grouping', 'latest', 'SELECT DISTINCT ON (p.id) name, title FROM loans l JOIN pupils p ON p.id = pupil_id JOIN books b ON b.id = book_id ORDER BY p.id, taken DESC')
  // A mess that one reader leaves behind does not reach the next query
  await assert.rejects(askSql(db, 'BEGIN; DROP TABLE loans CASCADE; SELECT nope', get('sql-joins', 'north')), /nope/)
  await askSql(db, 'BEGIN; SET search_path = nowhere;')
  await right('sql-joins', 'north', get('sql-joins', 'north').solution)
  await db.close()
})
test('MongoDB: every solution is right, and likely mistakes are found', async () => {
  const { askMongo } = await load('../src/ui/ask-mongo.ts', { bundle: true })
  for (const [slug, set] of all) if (set.db === 'mongo') {
    assert.ok(askMongo(set.first).mine.docs.length, slug)
    for (const a of set.list) { const r = askMongo(a.solution, a); assert.equal(r.ok, true, `${slug}/${a.id}: ${JSON.stringify(r)}`) }
  }
  const wrong = (slug, id, code, note) => { const r = askMongo(code, get(slug, id)); assert.equal(r.ok, false, code); if (note) assert.match(r.note, note) }
  wrong('mongodb', 'south', "db.pupils.find({ tower: 'South' }, { name: 1 })")
  wrong('mongodb', 'south', "db.pupil.find({ tower: 'South' })", /no collection/)
  wrong('mongodb', 'socks', "db.pupils.find({ 'trunk.thing': 'sock', 'trunk.count': { $gte: 5 } }, { name: 1, _id: 0 })")
  wrong('mongodb', 'join-club', "db.pupils.updateOne({ name: 'Lotte' }, { $push: { clubs: 'chess' } })", /can change/)
  wrong('mongodb-aggregation', 'top-club', "[{ _id: 'stars', members: 4 }]", /can change/)
  assert.throws(() => askMongo("db.pupils.updateOne({ name: 'Lotte' }, { clubs: [] })"), /operator/)
  assert.throws(() => askMongo('db.pupils.fnd()'), /no pupils\.fnd/)
  // As people write it in Python
  assert.equal(askMongo("db.pupils.update_one({'name': 'Lotte'}, {'$addToSet': {'clubs': 'chess'}})", get('mongodb', 'join-club')).ok, true)
  assert.deepEqual(askMongo("db.pupils.find({'year': 1}, {'name': 1, '_id': 0}).sort('name', -1).limit(1)").mine.docs, ["{ name: 'Sam' }"])
  assert.deepEqual(askMongo("db.loans.count_documents({'back': False})").mine.docs, ['3'])
  assert.deepEqual(askMongo("db.pupils.deleteMany({ tower: 'North' }); db.pupils.insertOne({ name: 'Nell' }); db.pupils.countDocuments()").mine.docs, ['6'])
  assert.deepEqual(askMongo("db.pupils.distinct('clubs')").mine.docs.length, 4)
})
