import { useEffect, useState } from 'react'
import { Machine, type MachineKind } from '../ui/art'
import { Beats, Choose, One, Row, Say } from './kit'
import type { LabProps } from './types'

/** Round numbers for learning: an app server handles 500 requests a second here, and a database 1,000. */
type Plan = { users: number; app: number; copies?: number; cdn?: boolean; cache?: boolean; queue?: boolean; clicks?: boolean }
function sums({ users, app, copies = 0, cdn, cache, queue, clicks = true }: Plan) {
  const peak = ((users * 10) / 86400) * 5
  const atApp = peak * (cdn ? 0.5 : 1)
  const reads = (atApp * (cache ? 0.2 : 1)) / (1 + copies)
  const writes = clicks ? peak * (queue ? 0.05 : 1) : 0
  return { app: atApp / (app * 500), db: (reads + writes) / 1000 }
}
const word = (n: number) => (n >= 1e6 ? `${n / 1e6} million` : n.toLocaleString('en'))

function Part({ k, name, sub, load, lamp }: { k: MachineKind; name: string; sub: string; load?: number; lamp?: string }) {
  const over = (load ?? 0) > 1
  return (
    <div className={`part ${over ? 'hotspot' : ''}`}>
      <div className="h"><Machine k={k} lamp={over ? 'var(--bad)' : lamp} /><span>{name}<small>{sub}</small></span></div>
      {load !== undefined && <><div className="bar"><i style={{ transform: `scaleX(${Math.min(1, load)})`, background: over ? 'var(--ink)' : load > 0.8 ? 'var(--yellow)' : undefined }} /></div><small className="cap">{over ? `Too busy: over by ${Math.round((load - 1) * 100)}%` : `${Math.round(load * 100)}% busy`}</small></>}
    </div>
  )
}

function System(p: Plan) {
  const { app, db } = sums(p)
  return (
    <div className="board sys">
      <div className="col"><Part k="user" name="People" sub={word(p.users)} lamp="var(--sky)" />{p.cdn && <Part k="cdn" name="CDN" sub="Answers half of them" lamp="var(--lime)" />}</div>
      <div className="col"><Part k="server" name={p.app > 1 ? `App × ${p.app}` : 'App'} sub="Does the work" load={app} lamp="var(--lilac)" />{p.queue && <Part k="queue" name="Queue" sub="Holds the clicks" lamp="var(--pink)" />}</div>
      <div className="col">{p.cache && <Part k="cache" name="Cache" sub="Answers 4 in 5" lamp="var(--lime)" />}<Part k="db" name={p.copies ? `Database + ${p.copies}` : 'Database'} sub="Remembers" load={db} lamp="var(--orange)" /></div>
    </div>
  )
}

const first: Plan = { users: 1e7, app: 2, queue: true }
function Finale({ done }: { done: () => void }) {
  const [p, setP] = useState(first)
  const { app, db } = sums(p)
  const ok = app <= 1 && db <= 1
  useEffect(() => { if (ok) done() }, [ok, done])
  return (
    <div className="lab">
      <System {...p} />
      {ok ? <Say mood="good" b="Ten million people, and nothing is red.">You built that.</Say> : <Say mood="bad" b={app > 1 ? 'The app is too busy.' : 'The database is too busy.'}>{app > 1 ? (p.cdn ? 'It needs more servers.' : 'Add servers, or let a CDN answer some people first.') : 'Too many people read from it. What could answer them sooner?'}</Say>}
      <div className="picks">
        {ok ? <button type="button" className="btn" onClick={() => setP(first)}>Start again</button> : <>
          <button type="button" className="btn" onClick={() => setP({ ...p, app: p.app + 2 })}>2 more app servers</button>
          <button type="button" className="btn" disabled={p.cdn} onClick={() => setP({ ...p, cdn: true })}>A CDN</button>
          <button type="button" className="btn" disabled={p.cache} onClick={() => setP({ ...p, cache: true })}>A cache</button>
        </>}
      </div>
    </div>
  )
}

export default function DesignLab({ step, done }: LabProps) {
  if (step === 0) return (
    <Choose done={done} start="Somebody says: “Build me a link shortener.”" options={[
      ['Which database should I use?', 'Too early.', 'You do not know yet what you need to store.', 'bad'],
      ['What must it do, and for how many?', 'Yes.', 'The answer decides everything else.', 'good'],
      ['Which language is fastest?', 'Too early.', 'It nearly never decides if a design is good.', 'bad'],
    ]} />
  )
  if (step === 1) return (
    <Choose done={done} start="A day has 86,400 seconds. Say 100,000, to make it easy." options={[
      ['About 1', 'Too low.', 'Ten million divided by 100,000 is 100.', 'bad'],
      ['About 100', 'Right.', 'The exact number is 116. Close enough! One or two servers can do that.', 'good'],
      ['About 10,000', 'Too high.', 'Ten million divided by 100,000 is 100.', 'bad'],
    ]}>{() => <Row><One pic={<span className="big">10,000,000</span>} name="requests a day" /><One pic={<span className="big">?</span>} name="requests a second" /></Row>}</Choose>
  )
  if (step === 2) return (
    <Beats done={done} start="One server and one database." beats={[
      ['Bring 100,000 people', 'Still calm.', 'One box is enough for more than people think.', 'good'],
      ['Bring 1 million people', 'Now something is red.', 'This is the right time to change it, and not before.', 'bad'],
    ]}>{(n) => <System users={[1000, 1e5, 1e6][n]} app={1} clicks={false} />}</Beats>
  )
  if (step === 3) return (
    <Choose done={done} start="One part is red. Help that one." options={[
      ['Add a cache', 'Nothing got better.', 'A cache helps the database, and the database was fine.', 'bad'],
      ['Add an app server', 'That was the one.', 'The app was full. Now two of them share the work.', 'good'],
    ]}>{(pick) => <System users={1e6} app={pick === 1 ? 2 : 1} cache={pick === 0} clicks={false} />}</Choose>
  )
  if (step === 4) return (
    <Beats done={done} start="Now every click is written down too. The database cannot keep up." beats={[['Put the clicks in a queue', 'Calm again.', 'A worker writes them down later, many at once. Nobody was waiting for that.', 'good']]}>
      {(n) => <System users={1e6} app={2} queue={n > 0} />}
    </Beats>
  )
  if (step === 5) return (
    <Choose done={done} start="One seat is left. The two copies of your database cannot talk to each other." options={[
      ['Say “please try again soon”', 'Safe.', 'Somebody has to wait. But the seat is never sold twice.', 'good'],
      ['Sell it anyway', 'Sold twice!', 'The other copy sold it too. For a like button this would be fine, but not for a seat.', 'bad'],
    ]}>{(pick) => <Row>{['Copy in Paris', 'Copy in Tokyo'].map((x) => <One key={x} pic={<Machine k="db" lamp="var(--orange)" />} name={x} note={pick === 1 ? 'Sold the seat' : '1 seat left'} bad={pick === 1} on={pick === 0} />)}</Row>}</Choose>
  )
  return <Finale done={done} />
}
