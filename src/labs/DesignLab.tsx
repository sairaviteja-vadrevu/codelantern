import { useEffect, useState, type ReactNode } from 'react'
import { Minus, Plus } from 'lucide-react'
import { Machine, Pip, type MachineKind } from '../ui/art'
import { Slide, Switch } from '../ui/bits'
import type { LabProps } from './types'

const USERS = [1_000, 10_000, 100_000, 1_000_000, 3_000_000, 10_000_000]
const word = (n: number) => (n >= 1e6 ? `${n / 1e6} million` : n.toLocaleString('en'))
const nf = (n: number) => (n < 10 ? n.toFixed(1) : Math.round(n).toLocaleString('en'))

function Count({ label, n, min, max, set }: { label: string; n: number; min: number; max: number; set: (n: number) => void }) {
  return (
    <span className="count" role="group" aria-label={label}>
      <button type="button" aria-label={`Fewer: ${label}`} disabled={n <= min} onClick={() => set(n - 1)}><Minus /></button><output>{n}</output>
      <button type="button" aria-label={`More: ${label}`} disabled={n >= max} onClick={() => set(n + 1)}><Plus /></button>
    </span>
  )
}

function Part({ k, name, sub, load, lamp, children }: { k: MachineKind; name: string; sub: string; load?: number; lamp?: string; children?: ReactNode }) {
  const over = (load ?? 0) > 1
  return (
    <div className={`part ${over ? 'hotspot' : ''}`}>
      <div className="h"><Machine k={k} lamp={over ? 'var(--bad)' : lamp} /><span>{name}<small>{sub}</small></span></div>
      {load !== undefined && <><div className="bar"><i style={{ transform: `scaleX(${Math.min(1, load)})`, background: over ? 'var(--ink)' : load > 0.8 ? 'var(--yellow)' : undefined }} /></div><small className="cap">{over ? `Over by ${load > 10 ? `${Math.round(load)}×` : `${Math.round((load - 1) * 100)}%`}` : `${Math.round(load * 100)}% busy`}</small></>}
      {children}
    </div>
  )
}

export default function DesignLab({ step, onDid }: LabProps) {
  const [u, setU] = useState(0)
  const [app, setApp] = useState(1)
  const [rep, setRep] = useState(0)
  const [cdn, setCdn] = useState(false)
  const [cache, setCache] = useState(false)
  const [queue, setQueue] = useState(false)
  // The third step asks you to raise the users yourself, so it starts below the breaking point
  useEffect(() => { setU((x) => (step === 2 ? 2 : Math.max(x, [0, 3, 2, 3, 3, 4, 5][step] ?? 0))) }, [step])

  const users = USERS[u]
  const peak = ((users * 10) / 86400) * 5
  const atApp = peak * (cdn ? 0.5 : 1)
  const appLoad = atApp / (app * 500)
  const reads = (atApp * (cache ? 0.2 : 1)) / (1 + rep)
  const writes = peak * (queue ? 0.05 : 1)
  const dbLoad = (reads + writes) / 1000
  const repLoad = (reads + writes * 0.25) / 1000
  const machines = app + (app > 1 ? 1 : 0) + 1 + rep + (cache ? 1 : 0) + (queue ? 1 : 0)
  const ok = appLoad <= 1 && dbLoad <= 1
  const worst = appLoad >= dbLoad ? 'app' : 'db'

  useEffect(() => {
    if (!ok) return
    if (users >= 1e6) onDid('1m')
    if (users >= 1e7) { onDid('10m'); if (machines <= 10) onDid('lean') }
  })

  const hint = ok
    ? users >= 1e7 ? `Ten million people on ${machines} machines. ${machines <= 10 ? 'Lean and calm.' : 'Now try it with fewer.'}` : `${word(users)} people served by ${machines} ${machines === 1 ? 'machine' : 'machines'}. Bring more people.`
    : worst === 'app' ? 'The app servers are full. Add more, or let a CDN answer some requests first.'
    : writes > reads ? 'The database is drowning in click counts. Nobody is waiting for those writes, so queue them.'
    : 'The database is drowning in reads. A cache or a replica would help.'

  return (
    <div className="lab">
      <Slide label="People using it" min={0} max={5} value={u} show={word(users)} onChange={setU} />
      <div className="board sys">
        <div className="col">
          <Part k="user" name="Visitors" sub={`${nf(peak)} a second at peak`} lamp="var(--sky)" />
          {cdn && <Part k="cdn" name="CDN" sub="Answers half, nearby" lamp="var(--lime)" />}
          {app > 1 && <Part k="gate" name="Balancer" sub="Shares the work" lamp="var(--pink)" />}
        </div>
        <div className="col">
          <Part k="server" name={app > 1 ? `App × ${app}` : 'App'} sub={`${nf(atApp)} requests/s`} load={appLoad} lamp="var(--lilac)" />
          {cache && <Part k="cache" name="Cache" sub="Answers 4 in 5 reads" lamp="var(--lime)" />}
          {queue && <Part k="queue" name="Queue" sub="Batches the clicks" lamp="var(--pink)" />}
        </div>
        <div className="col">
          <Part k="db" name="Main database" sub={`${nf(reads)} reads, ${nf(writes)} writes/s`} load={dbLoad} lamp="var(--orange)" />
          {rep > 0 && <Part k="db" name={`Replica${rep > 1 ? `s × ${rep}` : ''}`} sub={`${nf(reads)} reads/s each`} load={repLoad} lamp="var(--orange)" />}
        </div>
      </div>
      <p className={`verdict ${ok ? (users >= 1e6 ? 'good' : '') : 'bad'}`} aria-live="polite"><Pip mood={ok ? (users >= 1e6 ? 'yay' : 'ok') : 'sad'} /><span><b>{ok ? 'Holding.' : 'Something is full.'}</b> {hint}</span></p>
      <div className="lab-grid">
        <div className="lab-row"><Count label="App servers" n={app} min={1} max={12} set={setApp} /><span className="cap">App servers</span></div>
        <div className="lab-row"><Count label="Read replicas" n={rep} min={0} max={4} set={setRep} /><span className="cap">Read replicas</span></div>
        <Switch on={cdn} onChange={setCdn}>CDN</Switch>
        <Switch on={cache} onChange={setCache}>Cache</Switch>
        <Switch on={queue} onChange={setQueue}>Queue for click counts</Switch>
      </div>
      <p className="cap">Round numbers for learning: an app server handles 500 requests a second here, a database 1,000. Real ones vary a lot.</p>
    </div>
  )
}
