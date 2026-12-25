import { seed, type Ask } from '../data/queries'
import { byHand, judge, type Answer, type Shown } from './ask'

type Result = { fields: { name: string }[]; rows: unknown[][] }
/** The part of PGlite that is needed here */
export type Db = { exec(sql: string, options: { rowMode: 'array' }): Promise<unknown[]> }

const text = (v: unknown) =>
  v === null ? 'NULL'
  : v instanceof Date ? v.toISOString().replace('T00:00:00.000Z', '').replace('T', ' ').replace(/\.000Z$/, '')
  : typeof v === 'object' ? JSON.stringify(v) : String(v)

async function run(db: Db, sql: string): Promise<Shown | null> {
  const all = (await db.exec(sql, { rowMode: 'array' })) as Result[]
  const last = all.findLast((r) => r.fields.length)
  return last ? { cols: last.fields.map((f) => f.name), rows: last.rows.map((r) => r.map(text)) } : null
}
async function fresh(db: Db, big?: boolean, onShelf?: boolean, more = false) {
  // The reader may have left a transaction open, or changed a setting
  await run(db, 'ROLLBACK; RESET ALL; DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public;')
  await run(db, seed({ big, onShelf, more }))
}
const ways = async (db: Db, sql: string) => {
  const p = (await run(db, `EXPLAIN (COSTS OFF) ${sql.trim().replace(/;\s*$/, '')}`)) as { rows: string[][] }
  return p.rows.map((r) => r[0]).join('\n')
}

export async function askSql(db: Db, code: string, ask?: Ask, big?: boolean, onShelf?: boolean): Promise<Answer> {
  if (!code.replace(/--.*$/gm, '').trim()) return { type: 'answer', ok: ask ? false : null, mine: null, note: 'Write a query first.' }
  await fresh(db, big ?? ask?.big, onShelf)
  if (!ask) return { type: 'answer', ok: null, mine: await run(db, code) }
  if (ask.plan) {
    const own = !ask.plan.of
    if (own) await run(db, 'CREATE INDEX visits_at ON visits (at)')
    const mine = await run(db, code)
    const made = (await run(db, "SELECT indexdef FROM pg_indexes WHERE tablename = 'visits' AND indexname NOT IN ('visits_pkey', 'visits_at')")) as { rows: string[][] }
    if (own && made.rows.length) return { type: 'answer', ok: false, mine: null, note: 'You made a new index. This time, only change the query.' }
    if (!own && !made.rows.length) return { type: 'answer', ok: false, mine, note: 'There is no new index on `visits` yet.' }
    if (!own && made.rows.length > 1) return { type: 'answer', ok: false, mine: null, note: 'One index is enough here.' }
    await run(db, 'ANALYZE visits')
    if (own) {
      const want = (await run(db, ask.solution))!
      const j = judge(mine, want)
      if (!j.ok) return { type: 'answer', ...j, mine, want }
    }
    const plan = await ways(db, ask.plan.of ?? code)
    const bad = ask.plan.avoid.find((w) => plan.includes(w))
    return { type: 'answer', ok: !bad, mine: null, plan, note: bad === 'Sort' ? 'It finds the rows quickly now, but it still has to sort them.' : bad ? 'It still reads every row.' : undefined }
  }
  const once = async (sql: string, more: boolean) => { await fresh(db, false, onShelf, more); const r = await run(db, sql); return ask.after ? run(db, ask.after) : r }
  const mine = await once(code, false), want = (await once(ask.solution, false))!
  const j = judge(mine, want, ask.ordered)
  if (!j.ok) return { type: 'answer', ...j, mine, want }
  const again = judge(await once(code, true), (await once(ask.solution, true))!, ask.ordered)
  return again.ok ? { type: 'answer', ok: true, mine } : { type: 'answer', ok: false, mine, note: byHand }
}
