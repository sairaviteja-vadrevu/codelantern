import { useState } from 'react'
import { Search } from 'lucide-react'
import { Machine } from '../ui/art'
import { reduced, sleep } from '../ui/bits'
import { Beats, Choose, Go, One, Row, Say, useRun } from './kit'
import type { LabProps } from './types'

const CELLS = 96, ASHA = 70
function Find({ index, done }: { index: boolean; done: () => void }) {
  const [read, setRead] = useState<Set<number>>(new Set())
  const [over, setOver] = useState(false)
  const [busy, run] = useRun()
  const go = () => run(async (live) => {
    setOver(false)
    const seen = new Set<number>()
    if (index) {
      for (let lo = 0, hi = CELLS - 1; lo <= hi;) {
        const mid = (lo + hi) >> 1
        seen.add(mid); setRead(new Set(seen))
        await sleep(420)
        if (!live()) return
        if (mid === ASHA) break
        if (mid < ASHA) lo = mid + 1; else hi = mid - 1
      }
    } else for (let i = 0; i < CELLS; i++) {
      seen.add(i)
      if (reduced() || i % 2 === 0) continue
      setRead(new Set(seen))
      await sleep(42)
      if (!live()) return
    }
    setRead(seen); setOver(true); done()
  })
  return (
    <div className="lab">
      <div className="board cells" role="img" aria-label="A table drawn as 96 squares. Asha is in one of them.">
        {Array.from({ length: CELLS }, (_, i) => <i key={i} className={over && i === ASHA ? 'hit' : read.has(i) ? 'read' : ''} />)}
      </div>
      {over ? index ? <Say mood="good" b="A few looks, and there she is.">In a table with a million rows, it takes about 20.</Say> : <Say mood="bad" b="Found her, after reading every row.">In a table with a million rows, that is a million looks.</Say>
        : <Say>{busy ? 'Looking…' : index ? 'Same table, now with an index.' : 'Asha is in one of these squares.'}</Say>}
      <div className="lab-row"><Go busy={busy} onClick={go}><Search />Find Asha</Go></div>
    </div>
  )
}

function Shape({ done }: { done: () => void }) {
  return (
    <Choose all done={done} start="Asha bought a mug and a lamp." options={[
      ['As tables', 'Each fact is kept once.', 'The number 42 joins them. Change her name in one place, and every order is right.'],
      ['As a document', 'Everything about Asha is in one piece.', 'It is easy to read at once. But “who bought a lamp?” means looking in every document.'],
    ]}>
      {(pick) => { const s = pick === 1 ? 'doc' : 'table'; return <div className="board shape" tabIndex={0} aria-label="Asha’s orders">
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
      </div> }}
    </Choose>
  )
}

const orders = [['901', 'Mug', 'Monday'], ['902', 'Lamp', 'Tuesday'], ['903', 'Book', 'This morning']]
export default function DataLab({ step, done }: LabProps) {
  if (step === 0) return (
    <Beats done={done} start="There are 10 mugs. Asha and Ben buy one at the same moment." beats={[['Both press Buy', 'The file is wrong.', 'Both read “10” and both wrote “9”. The database let one go first, then the other.', 'bad']]}>
      {(n) => <Row><One pic={<span className="big">{n ? 9 : 10}</span>} name="In a file" note={n ? 'One sale is lost' : 'mugs'} bad={n > 0} /><One pic={<span className="big">{n ? 8 : 10}</span>} name="In a database" note={n ? 'Right' : 'mugs'} on={n > 0} /></Row>}
    </Beats>
  )
  if (step < 3) return <Find index={step === 2} done={done} />
  if (step === 3) return (
    <Beats done={done} start="Asha sends Ben 50. The server will crash halfway." beats={[
      ['Send 50', '50 has vanished.', 'Asha paid, and Ben got nothing.', 'bad'],
      ['Try again with a transaction', 'Nothing is lost.', 'The database saw a half-finished job, and undid it.', 'good'],
    ]}>
      {(n) => <Row>{([['Asha', n === 1 ? 50 : 100], ['Ben', 20], ['Together', n === 1 ? 70 : 120]] as const).map(([who, v], i) => <One key={who} pic={<span className="big">{v}</span>} name={who} bad={i === 2 && n === 1} on={i === 2 && n === 2} />)}</Row>}
    </Beats>
  )
  if (step === 4) return <Shape done={done} />
  return (
    <Beats done={done} start="Three orders, safe for now." beats={[
      ['Delete everything by accident', 'Every order is gone.', 'One forgotten word did that.', 'bad'],
      ['Bring back last night’s copy', 'Nearly all of it is back.', 'This morning’s order came after the copy. Copy more often, and you lose less.', 'good'],
    ]}>
      {(n) => <Row>{orders.map(([id, item, day], i) => { const gone = n === 1 || (n === 2 && i === 2); return <One key={id} pic={<Machine k="db" off={gone} lamp="var(--orange)" />} name={item} note={gone ? 'Gone' : day} bad={gone} /> })}</Row>}
    </Beats>
  )
}
