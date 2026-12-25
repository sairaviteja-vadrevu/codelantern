import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { Check, Play } from 'lucide-react'
import { collections, shelf, tables, visitCols, type Ask, type Asks } from '../data/queries'
import { markDid, saveCode, useProgress } from '../store'
import { show, type Job, type Reply, type Shown } from './ask'
import { Rich, Seg } from './bits'
import { Code } from './Code'
import { Editor } from './Editor'
import './query.css'

type Db = Asks['db']
const LIMIT = 5000

/** One database of each kind for the whole page */
const running: Partial<Record<Db, { worker: Worker; busy: boolean }>> = {}
const drop = (db: Db) => { running[db]?.worker.terminate(); delete running[db] }
function warmUp(db: Db) {
  return (running[db] ??= {
    worker: db === 'sql' ? new Worker(new URL('./ask-sql.worker.ts', import.meta.url), { type: 'module' }) : new Worker(new URL('./ask-mongo.worker.ts', import.meta.url), { type: 'module' }),
    busy: false,
  })
}
let runs = 0
/** Sends a query. Returns a function that stops it. */
function send(db: Db, job: Omit<Job, 'id'>, hear: (r: Reply) => void) {
  if (running[db]?.busy) drop(db)
  const d = warmUp(db), id = ++runs
  let timer = 0
  d.busy = true
  const end = (r: Reply) => { clearTimeout(timer); d.busy = false; hear(r) }
  d.worker.onmessage = ({ data }: MessageEvent<{ id: number; reply: Reply }>) => {
    if (data.id !== id) return
    if (data.reply.type === 'missing') { drop(db); return end(data.reply) }
    if (data.reply.type !== 'ready') return end(data.reply)
    timer = window.setTimeout(() => { drop(db); end({ type: 'error', stopped: true, message: 'No answer after 5 seconds. A join without ON can make a very long list.' }) }, LIMIT)
    hear(data.reply)
  }
  d.worker.onerror = () => { drop(db); end({ type: 'missing' }) }
  d.worker.postMessage({ ...job, id } satisfies Job)
  return () => { clearTimeout(timer); if (d.busy && running[db] === d) drop(db) }
}

type Run = { state: 'idle' | 'loading' | 'running' } | { state: 'done'; reply: Exclude<Reply, { type: 'ready' } | { type: 'missing' }> } | { state: 'missing' }
/** The writing, the running and the result. Shared by the free box and the problems. */
function useQuery(db: Db, slot: string, start: string, ask?: Ask, big?: boolean, onShelf?: boolean, won?: () => void) {
  const code = useProgress().code[slot] ?? start
  const [run, setRun] = useState<Run>({ state: 'idle' })
  const stop = useRef<() => void>(null)
  useEffect(() => () => stop.current?.(), [])
  const edit = (v: string) => { warmUp(db); saveCode(slot, v === start ? undefined : v) }
  const go = () => {
    stop.current?.()
    setRun({ state: 'loading' })
    stop.current = send(db, { code, ask, big, onShelf }, (r) => {
      if (r.type === 'ready') return setRun({ state: 'running' })
      if (r.type === 'missing') return setRun({ state: 'missing' })
      if (r.type === 'answer' && r.ok) won?.()
      setRun({ state: 'done', reply: r })
    })
  }
  return { code, run, edit, go, reset: () => { stop.current?.(); saveCode(slot, undefined); setRun({ state: 'idle' }) } }
}

const MOST = 12
export function Rows({ data, label }: { data: Shown; label: string }) {
  if ('docs' in data) return <><pre className="docs" tabIndex={0} aria-label={label}>{data.docs.slice(0, MOST).join('\n') || 'Nothing found'}</pre>{data.docs.length > MOST && <p className="tip">and {data.docs.length - MOST} more</p>}</>
  return (
    <>
      <div className="grid-box" tabIndex={0} role="region" aria-label={label}>
        <table className="grid">
          <thead><tr>{data.cols.map((c, i) => <th key={i} scope="col">{c}</th>)}</tr></thead>
          <tbody>{data.rows.slice(0, MOST).map((r, i) => <tr key={i}>{r.map((v, k) => <td key={k} className={v === 'NULL' ? 'none' : undefined}>{v}</td>)}</tr>)}</tbody>
        </table>
      </div>
      {!data.rows.length ? <p className="tip">No rows</p> : data.rows.length > MOST && <p className="tip">and {(data.rows.length - MOST).toLocaleString('en-GB')} more</p>}
    </>
  )
}

function Result({ db, run, cost }: { db: Db; run: Run; cost?: string }) {
  return (
    <div aria-live="polite">
      {run.state === 'loading' && <p className="result">{db === 'sql' ? 'Getting PostgreSQL ready. The first time takes a few seconds.' : 'Getting ready…'}</p>}
      {run.state === 'running' && <p className="result">Running…</p>}
      {run.state === 'missing' && <p className="result bad">The database could not be loaded. Check your connection, then run it again.</p>}
      {run.state === 'done' && (run.reply.type === 'error'
        ? <div className="result bad"><p><b>{run.reply.stopped ? 'We stopped it.' : 'The database did not understand this.'}</b></p><pre>{run.reply.message}</pre></div>
        : <div className={`result ${run.reply.ok === null ? '' : run.reply.ok ? 'good' : 'bad'}`}>
          {run.reply.ok ? <p><b>That is right.</b> {cost && <Rich text={cost} />}</p>
            : run.reply.ok === false ? <p><b>Not yet.</b> {run.reply.note && <Rich text={run.reply.note} />}</p>
            : run.reply.note && <p><Rich text={run.reply.note} /></p>}
          {run.reply.plan && <><p>The way PostgreSQL would take:</p><pre className="plan" tabIndex={0} aria-label="The plan">{run.reply.plan}</pre></>}
          {run.reply.mine ? <>{run.reply.want && <p>You got:</p>}<Rows data={run.reply.mine} label="Your result" /></> : run.reply.ok === null && !run.reply.note && <p>Done. It gave no rows back.</p>}
          {run.reply.want && <><p>The answer looks like this:</p><Rows data={run.reply.want} label="The right result" /></>}
        </div>)}
    </div>
  )
}

const opens = { sql: /\($/, mongo: /[{([]\s*$/ }
const say = { sql: 'SQL', mongo: 'MongoDB' }

function QueryCard({ slug, db, a, onShelf }: { slug: string; db: Db; a: Ask; onShelf?: boolean }) {
  const start = db === 'sql' ? '-- Your query here\n' : '// Your query here\n'
  const q = useQuery(db, `${slug}/${a.id}`, start, a, a.big, onShelf, () => markDid(slug, a.id))
  const solved = useProgress().did.includes(`${slug}/${a.id}`)
  const { hash } = useLocation()
  const [open, setOpen] = useState(hash === `#${a.id}`)
  useEffect(() => { if (hash === `#${a.id}`) setOpen(true) }, [hash, a.id])
  const [hints, setHints] = useState(0)
  return (
    <details name="problems" className="ask prob sheet" id={a.id} open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary><span className="kind">{a.level}</span><h3>{a.title}{solved && <span className="solved"><Check aria-hidden strokeWidth={4} />Solved</span>}</h3><i aria-hidden /></summary>
      {open && <div className="reply">
        <div className="task">
          {a.story.map((s) => <p key={s}><Rich text={s} /></p>)}
          <ul className="uses" aria-label="What you need">{a.uses.map((u) => <li key={u}><code>{u}</code></li>)}</ul>
          {hints > 0 && <ol className="hints" aria-live="polite">{a.hints.slice(0, hints).map((h, i) => <li key={h}><b>Hint {i + 1}.</b> <Rich text={h} /></li>)}</ol>}
          {hints < a.hints.length && <button type="button" className="btn small" onClick={() => setHints(hints + 1)}>{hints ? 'Another hint' : 'Give me a hint'}</button>}
        </div>
        <div className="desk">
          <Editor id={`e-${a.id}`} label={`Your answer, in ${say[db]}`} value={q.code} start={start} rows={6} indent="  " opens={opens[db]} onChange={q.edit} onRun={q.go} onReset={q.reset} />
          <div className="lab-row"><button type="button" className="btn hot" onClick={q.go}><Play />Run it</button><p className="tip">or press Ctrl or ⌘ and Enter</p></div>
          <Result db={db} run={q.run} cost={a.cost} />
          <details className="reveal"><summary>Show a solution</summary><Code files={[{ name: `${a.id}.${db === 'sql' ? 'sql' : 'js'}`, code: a.solution }]} /><p><Rich text={a.cost} /></p></details>
        </div>
      </div>}
    </details>
  )
}

const looks: Record<Db, [string, Shown][]> = {
  sql: [...tables, shelf].map((t) => [t.name, { cols: t.cols.map((c) => c[0]), rows: t.rows.map((r) => r.map((v) => (v === null ? 'NULL' : String(v)))) }]),
  mongo: [],
}
export function Queries({ slug, set }: { slug: string; set: Asks }) {
  const { db } = set
  const q = useQuery(db, `${slug}/free`, set.first, undefined, set.big, set.onShelf)
  const names = db === 'mongo' ? Object.keys(collections()) : set.big ? [] : set.onShelf ? [shelf.name] : tables.map((t) => t.name)
  const [name, setName] = useState(names[0])
  const see = db === 'sql' ? looks.sql.find(([n]) => n === name)?.[1] : { docs: collections()[name].map(show) }
  return (
    <>
      <p><Rich text={set.line} /></p>
      <div className="sheet free">
        <div className="free-data">
          <h3>{set.onShelf ? <>The table <code>shelf</code></> : db === 'sql' ? 'What is in the tables' : 'What is in the collections'}</h3>
          {names.length > 1 && <Seg label={db === 'sql' ? 'Table' : 'Collection'} value={name} onChange={setName} options={names.map((n) => [n, n])} />}
          {see ? <Rows data={see} label={name} /> : <p><code>{visitCols}</code></p>}
        </div>
        <div className="desk">
          <h3>Try anything</h3>
          <Editor id={`e-${slug}`} label={say[db]} value={q.code} start={set.first} rows={5} indent="  " opens={opens[db]} onChange={q.edit} onRun={q.go} onReset={q.reset} />
          <div className="lab-row"><button type="button" className="btn hot" onClick={q.go}><Play />Run it</button><p className="tip">You cannot break anything. Every run starts fresh.</p></div>
          <Result db={db} run={q.run} />
        </div>
      </div>
      <h3 className="asks-head">Now solve these</h3>
      <div className="asks">{set.list.map((a) => <QueryCard key={a.id} slug={slug} db={db} a={a} onShelf={set.onShelf} />)}</div>
      <p className="tested">{db === 'sql'
        ? 'This is the real PostgreSQL, with pgvector, running inside your browser. The first run downloads it, about 6 MB. Your queries stay on your computer.'
        : 'This is a small stand-in that understands MongoDB’s query language. It is not MongoDB itself, so indexes and very large data are missing. You may also write the names as in Python, such as `update_one`.'.split('`').map((x, i) => (i % 2 ? <code key={i}>{x}</code> : x))}</p>
    </>
  )
}
