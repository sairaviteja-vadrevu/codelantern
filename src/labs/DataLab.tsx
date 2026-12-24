import { useEffect, useRef, useState } from 'react'
import { DatabaseBackup, Search, Trash2, Zap } from 'lucide-react'
import { Pip } from '../ui/art'
import { reduced, Seg, sleep, Slide, Switch } from '../ui/bits'
import type { LabProps } from './types'

const SIZES = [1_000, 100_000, 1_000_000, 100_000_000]
const CELLS = 96
const nf = new Intl.NumberFormat('en')

function Find({ index0, onDid }: { index0: boolean; onDid: LabProps['onDid'] }) {
  const [index, setIndex] = useState(index0)
  const [size, setSize] = useState(2)
  const [read, setRead] = useState<Set<number>>(new Set())
  const [hit, setHit] = useState<number | null>(null)
  const [target, setTarget] = useState(70)
  const [busy, setBusy] = useState(false)
  const [last, setLast] = useState<{ scan?: number; index?: number }>({})
  const run = useRef(0)
  useEffect(() => { setIndex(index0) }, [index0])
  useEffect(() => () => { run.current++ }, [])
  const n = SIZES[size]
  const scanCost = n
  const indexCost = Math.ceil(Math.log2(n))

  const go = async () => {
    if (busy) return
    const id = ++run.current
    setBusy(true); setHit(null); setRead(new Set())
    const seen = new Set<number>()
    if (index) {
      let lo = 0, hi = CELLS - 1
      while (lo <= hi) {
        const mid = (lo + hi) >> 1
        seen.add(mid); setRead(new Set(seen))
        await sleep(300)
        if (id !== run.current) return
        if (mid === target) break
        if (mid < target) lo = mid + 1; else hi = mid - 1
      }
    } else {
      const chunk = reduced() ? CELLS : 2
      for (let i = 0; i < CELLS; i += chunk) {
        for (let j = i; j < Math.min(i + chunk, CELLS); j++) seen.add(j)
        setRead(new Set(seen))
        await sleep(42)
        if (id !== run.current) return
      }
    }
    setHit(target); setBusy(false)
    setLast((l) => ({ ...l, [index ? 'index' : 'scan']: index ? indexCost : scanCost }))
    onDid(index ? 'index' : 'scan')
  }
  const clear = () => { run.current++; setBusy(false); setHit(null); setRead(new Set()) }
  const max = Math.max(last.scan ?? 0, last.index ?? 0, 1)

  return (
    <div className="lab">
      <div className="board cells" role="img" aria-label="A table drawn as squares. Each square stands for many rows.">
        {Array.from({ length: CELLS }, (_, i) => <i key={i} className={hit === i ? 'hit' : read.has(i) ? 'read' : ''} />)}
      </div>
      <div className="lab-row">
        <button type="button" className="btn hot" onClick={go} aria-disabled={busy || undefined}><Search />Find Asha</button>
        <Switch on={index} onChange={(v) => { setIndex(v); clear() }}>Use an index</Switch>
        <button type="button" className="btn small" disabled={busy} onClick={() => { clear(); setLast({}); setTarget(20 + Math.floor(Math.random() * 74)) }}>Hide Asha somewhere else</button>
      </div>
      <Slide label="Rows in the table" min={0} max={3} value={size} show={nf.format(n)} onChange={(v) => { setSize(v); setLast({}); clear() }} />
      <div className="meters" aria-live="polite">
        {([['No index', last.scan], ['Index', last.index]] as const).map(([l, v]) => (
          <div className="m" key={l} style={{ gridTemplateColumns: '82px 1fr 148px' }}>
            <span>{l}</span><div className="bar"><i style={{ transform: `scaleX(${v ? Math.max(0.008, v / max) : 0})`, background: l === 'Index' ? undefined : 'var(--bad)' }} /></div>
            <output>{v ? `${nf.format(v)} looks` : 'Not tried'}</output>
          </div>
        ))}
      </div>
    </div>
  )
}

function Transfer({ onDid }: { onDid: LabProps['onDid'] }) {
  const [tx, setTx] = useState(false)
  const [money, setMoney] = useState([100, 20])
  const [msg, setMsg] = useState<[string, string, 'good' | 'bad' | '']>(['Ready.', 'Asha is about to send Ben 50.', ''])
  const [busy, setBusy] = useState(false)
  const run = useRef(0)
  useEffect(() => () => { run.current++ }, [])
  const total = money[0] + money[1]

  const stuck = busy || money[0] < 50
  const go = async (crash: boolean) => {
    if (stuck) return
    const id = ++run.current
    setBusy(true)
    const [a, b] = money
    setMsg(['Write 1 of 2.', 'Take 50 from Asha.', '']); setMoney([a - 50, b])
    await sleep(1000)
    if (id !== run.current) return
    if (!crash) { setMoney([a - 50, b + 50]); setMsg(['Done.', 'Both writes finished.', 'good']) }
    else if (tx) {
      setMsg(['Crash!', 'The server died before write 2.', 'bad'])
      await sleep(1100)
      if (id !== run.current) return
      setMoney([a, b]); setMsg(['Rolled back.', 'On restart the database saw an unfinished transaction and undid it. Nothing lost.', 'good']); onDid('safe')
    } else setMsg(['50 has vanished.', 'Asha paid, Ben got nothing, and no record says why.', 'bad'])
    setBusy(false)
  }
  return (
    <div className="lab">
      <div className="board purses">
        {([['Asha', money[0]], ['Ben', money[1]], ['Total', total]] as const).map(([n, v]) => (
          <div key={n} style={n === 'Total' ? { background: total === 120 || busy ? 'var(--sheet)' : 'var(--bad)', color: total === 120 || busy ? undefined : 'var(--ink)' } : undefined}><span className="cap">{n}</span><span className="big">{v}</span></div>
        ))}
      </div>
      <Switch on={tx} onChange={setTx}>Wrap both writes in a transaction</Switch>
      <div className="lab-row">
        <button type="button" className="btn hot" aria-disabled={stuck || undefined} onClick={() => go(true)}><Zap />Send 50 and crash halfway</button>
        <button type="button" className="btn" aria-disabled={stuck || undefined} onClick={() => go(false)}>Send 50 normally</button>
        <button type="button" className="btn small" disabled={busy} onClick={() => { setMoney([100, 20]); setMsg(['Ready.', 'Asha is about to send Ben 50.', '']) }}>Start over</button>
      </div>
      <p className={`verdict ${msg[2]}`} aria-live="polite"><Pip mood={msg[2] === 'bad' ? 'sad' : msg[2] === 'good' ? 'yay' : 'ok'} /><span><b>{msg[0]}</b> {msg[1]}</span></p>
    </div>
  )
}

function Shape() {
  const [s, setS] = useState<'table' | 'doc'>('table')
  return (
    <div className="lab">
      <Seg label="Shape of the data" value={s} onChange={setS} options={[['table', 'Tables (SQL)'], ['doc', 'Document (NoSQL)']]} />
      <div className="board shape" tabIndex={0} aria-label="The same order, stored two ways">
        {s === 'table' ? (
          <div style={{ display: 'grid', gap: 18 }}>
            <table><thead><tr><th>users.id</th><th>name</th></tr></thead><tbody><tr><td>42</td><td>Asha</td></tr></tbody></table>
            <table><thead><tr><th>orders.id</th><th>user_id</th><th>item</th><th>price</th></tr></thead><tbody><tr><td>901</td><td><mark>42</mark></td><td>Mug</td><td>12</td></tr><tr><td>902</td><td><mark>42</mark></td><td>Lamp</td><td>30</td></tr></tbody></table>
          </div>
        ) : <pre>{`{
  "id": 42,
  "name": "Asha",
  "orders": [
    { "id": 901, "item": "Mug",  "price": 12 },
    { "id": 902, "item": "Lamp", "price": 30, "gift": true }
  ]
}`}</pre>}
      </div>
      <p className="lab-note">{s === 'table'
        ? <><b>Facts live once and point at each other.</b> Rename Asha in one place and every order agrees. You can ask questions nobody planned for, such as total spend per item.</>
        : <><b>Everything about Asha in one piece.</b> One read fetches the lot, and an order can have an extra field like “gift” without asking anyone. But “who bought a lamp?” means looking through every document, unless you index it.</>}</p>
    </div>
  )
}

function Backup() {
  const all = [['901', 'Mug', 'Monday'], ['902', 'Lamp', 'Tuesday'], ['903', 'Book', 'This morning']]
  const [s, setS] = useState<'fine' | 'gone' | 'back'>('fine')
  const rows = s === 'fine' ? all : s === 'gone' ? [] : all.slice(0, 2)
  return (
    <div className="lab">
      <div className="board shape" style={{ minHeight: 190 }}>
        <table><thead><tr><th>order</th><th>item</th><th>placed</th></tr></thead><tbody>
          {rows.map((r) => <tr key={r[0]}>{r.map((c) => <td key={c}>{c}</td>)}</tr>)}
          {!rows.length && <tr><td colSpan={3}>0 rows</td></tr>}
        </tbody></table>
      </div>
      <div className="lab-row">
        <button type="button" className="btn" disabled={s === 'gone'} onClick={() => setS('gone')}><Trash2 />Run DELETE with no WHERE</button>
        <button type="button" className="btn hot" disabled={s !== 'gone'} onClick={() => setS('back')}><DatabaseBackup />Restore last night’s backup</button>
      </div>
      <p className={`verdict ${s === 'gone' ? 'bad' : s === 'back' ? 'good' : ''}`} aria-live="polite"><Pip mood={s === 'gone' ? 'sad' : 'ok'} /><span>{s === 'fine' ? 'Three orders, safe for now.' : s === 'gone' ? <><b>Every order, gone.</b> One forgotten word did that.</> : <><b>Nearly all back.</b> This morning’s order came after the backup, so it is lost. Back up more often and you lose less.</>}</span></p>
    </div>
  )
}

export default function DataLab({ step, onDid }: LabProps) {
  if (step === 3) return <Transfer onDid={onDid} />
  if (step === 4) return <Shape />
  if (step === 5) return <Backup />
  return <Find index0={step === 2} onDid={onDid} />
}
