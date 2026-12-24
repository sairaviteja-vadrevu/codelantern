/** A small stand-in for MongoDB: its query language, on a few documents in memory. Not a database. */
import { Aggregator, Query, updateMany, updateOne } from 'mingo'
import { collections, type Ask, type Doc } from '../data/queries'
import { byHand, judge, show, type Answer, type Shown } from './ask'

type Any = Record<string, unknown>
const copy = <T,>(v: T): T => structuredClone(v)
const tidy = (v: unknown): unknown => (Array.isArray(v) ? v.map(tidy) : v && typeof v === 'object' && !(v instanceof Date) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, tidy(x)])) : v)

class Cursor {
  private order?: Any; private from = 0; private most = Infinity
  constructor(private docs: Doc[], private filter: Any, private fields?: Any) {}
  /** `{ year: -1 }` as in mongosh, or `'year', -1` as in Python */
  sort(by: Any | string, way = 1) { this.order = typeof by === 'string' ? { [by]: way } : by; return this }
  skip(n: number) { this.from = n; return this }
  limit(n: number) { this.most = n || Infinity; return this }
  project(fields: Any) { this.fields = fields; return this }
  pretty() { return this }
  toArray(): Doc[] {
    let c = new Query(this.filter as never).find<Doc>(this.docs, this.fields as never)
    if (this.order) c = c.sort(this.order as never)
    c = c.skip(this.from)
    if (this.most !== Infinity) c = c.limit(this.most)
    return copy(c.all() as Doc[])
  }
  count() { return this.toArray().length }
}

let made = 0
export class Collection {
  constructor(private docs: Doc[], private all: (name: string) => Doc[]) {}
  find(filter: Any = {}, fields?: Any) { return new Cursor(this.docs, filter ?? {}, fields) }
  findOne(filter: Any = {}, fields?: Any) { return this.find(filter, fields).limit(1).toArray()[0] ?? null }
  aggregate(steps: Any[]) { return copy(new Aggregator((Array.isArray(steps) ? steps : [steps]) as never, { collectionResolver: this.all } as never).run(copy(this.docs) as never)) as Doc[] }
  countDocuments(filter: Any = {}) { return this.find(filter).count() }
  distinct(field: string, filter: Any = {}) { return [...new Set(this.find(filter).toArray().flatMap((d) => field.split('.').reduce<unknown>((v, k) => (Array.isArray(v) ? v.map((x) => x?.[k]) : (v as Any)?.[k]), d) as never))].filter((x) => x !== undefined) }
  insertOne(doc: Doc) { return this.insertMany([doc]) }
  insertMany(docs: Doc[]) {
    for (const d of docs) {
      const next = { _id: d._id ?? `new-${++made}`, ...copy(d) }
      if (this.docs.some((x) => x._id === next._id)) throw new Error(`E11000 duplicate key: there is already a document with _id ${show(next._id)}`)
      this.docs.push(next)
    }
    return { acknowledged: true, insertedCount: docs.length }
  }
  private change(one: boolean, filter: Any, how: Any, options?: Any) {
    if (!how || (!Array.isArray(how) && !Object.keys(how).every((k) => k.startsWith('$')))) throw new Error('An update needs an operator, such as { $set: { … } }')
    const r = (one ? updateOne : updateMany)(this.docs, filter as never, how as never, options as never)
    return { acknowledged: true, matchedCount: r.matchedCount, modifiedCount: r.modifiedCount }
  }
  updateOne(filter: Any, how: Any, options?: Any) { return this.change(true, filter, how, options) }
  updateMany(filter: Any, how: Any, options?: Any) { return this.change(false, filter, how, options) }
  private remove(filter: Any, most: number) {
    const gone = this.find(filter).limit(most).toArray().map((d) => d._id)
    this.docs.splice(0, this.docs.length, ...this.docs.filter((d) => !gone.includes(d._id)))
    return { acknowledged: true, deletedCount: gone.length }
  }
  deleteOne(filter: Any = {}) { return this.remove(filter, 1) }
  deleteMany(filter: Any = {}) { return this.remove(filter, 0) }
}

/** `update_one` works as well as `updateOne`, for people who come from Python */
const friendly = (c: object, what: string): object => new Proxy(c, {
  get(t, key) {
    if (typeof key !== 'string') return Reflect.get(t, key)
    const name = key.replace(/_([a-z])/g, (_, x: string) => x.toUpperCase())
    const f = Reflect.get(t, name)
    if (typeof f !== 'function') throw new Error(`This small MongoDB has no ${what}.${key}()`)
    return (...a: unknown[]) => { const r = f.apply(t, a); return r === t || r instanceof Cursor ? friendly(r, 'find()') : r }
  },
})

function run(code: string, more: boolean): { value: unknown; note?: string } {
  const data = collections(more)
  let note: string | undefined
  const get = (name: string) => {
    if (!data[name]) { data[name] = []; note = `There is no collection called “${name}” here. MongoDB does not complain: it just finds nothing.` }
    return data[name]
  }
  const db = new Proxy({}, { get: (_, name) => (name === 'getCollection' ? (n: string) => friendly(new Collection(get(n), get), n) : friendly(new Collection(get(String(name)), get), String(name))) })
  Object.assign(globalThis, { db, True: true, False: false, None: null })
  // Like mongosh, this gives back the value of the last line
  const value = (0, eval)(code)
  return { value: value instanceof Cursor ? value.toArray() : value, note }
}
const view = (v: unknown, forCompare = false): Shown | null => {
  if (v === undefined || typeof v === 'function') return null
  return { docs: (Array.isArray(v) ? v : [v]).map((d) => show(forCompare ? tidy(d) : d)) }
}

export function askMongo(code: string, ask?: Ask): Answer {
  if (!code.replace(/\/\/.*$/gm, '').trim()) return { type: 'answer', ok: ask ? false : null, mine: null, note: 'Write a query first.' }
  if (!ask) { const r = run(code, false); return { type: 'answer', ok: null, mine: view(r.value), note: r.note } }
  const once = (c: string, more: boolean) => run(ask.after ? `${c}\n;${ask.after}` : c, more)
  const mine = once(code, false), want = once(ask.solution, false)
  const j = judge(view(mine.value, true), view(want.value, true)!, ask.ordered)
  if (!j.ok) return { type: 'answer', ok: false, note: mine.note ?? j.note, mine: view(mine.value), want: view(want.value)! }
  const again = judge(view(once(code, true).value, true), view(once(ask.solution, true).value, true)!, ask.ordered)
  return again.ok ? { type: 'answer', ok: true, mine: view(mine.value) } : { type: 'answer', ok: false, mine: view(mine.value), note: byHand }
}
