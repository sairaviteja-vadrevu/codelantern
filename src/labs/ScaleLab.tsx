import { useEffect, useRef, useState } from 'react'
import { Database, Pause, Play, Plus } from 'lucide-react'
import { Machine } from '../ui/art'
import { reduced } from '../ui/bits'
import { Bar, Beats, One, Row, Say } from './kit'
import type { LabProps } from './types'

/** One dot stands for ten requests. Rates below are in dots per second. */
type Srv = { id: number; name: string; cap: number; q: number; work: number; down: number; known: boolean; flash: number }
type Dot = { id: number; t: number; to: number | null; lost: number }
type Sim = { time: number; servers: Srv[]; dots: Dot[]; next: number; rr: number; acc: number; log: { t: number; ok: boolean; full?: boolean }[]; calm: number }
const LIMIT = 5, NOTICE = 1.6
const mk = (i: number): Srv => ({ id: i, name: 'ABCDE'[i], cap: 4, q: 0, work: 0, down: 0, known: false, flash: 0 })
const fresh = (n = 3): Sim => ({ time: 0, servers: Array.from({ length: n }, (_, i) => mk(i)), dots: [], next: 1, rr: 0, acc: 0, log: [], calm: 0 })

/** Live traffic. Each step changes one thing about it. */
const setups = [
  { servers: 1, traffic: 70 },
  { servers: 1, traffic: 110 },
  { servers: 3, traffic: 60 },
  { servers: 3, traffic: 88 },
]
const begin = (step: number) => {
  const s = fresh(setups[step].servers)
  // Slow B starts with a full queue, so the reader sees the problem at once
  if (step === 3) Object.assign(s.servers[1], { cap: 2, q: LIMIT })
  return s
}

function Traffic({ step, done }: LabProps) {
  const [first] = useState(() => begin(step))
  const sim = useRef<Sim>(first)
  const [, frame] = useState(0)
  const { traffic } = setups[step]
  const [algo, setAlgo] = useState<'rr' | 'lc'>('rr')
  const [fixed, setFixed] = useState(false)
  const [play, setPlay] = useState(() => !reduced())
  const [seen, setSeen] = useState(false)
  const [narrow, setNarrow] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const cfg = useRef({ algo, fixed, done })
  cfg.current = { algo, fixed, done }

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting))
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 540))
    io.observe(box.current!); ro.observe(box.current!)
    return () => { io.disconnect(); ro.disconnect() }
  }, [])

  useEffect(() => {
    if (!play || !seen) return
    let raf = 0, prev = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, now - prev) / 1000)
      prev = now
      tick(dt)
      frame((n) => n + 1)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [play, seen])

  const tick = (dt: number) => {
    const s = sim.current, { algo, fixed, done } = cfg.current
    s.time += dt
    for (const v of s.servers) {
      if (v.down) { if (!v.known && s.time - v.down > NOTICE) v.known = true }
      else if (v.q > 0) { v.work += dt * v.cap; while (v.work >= 1 && v.q > 0) { v.work--; v.q--; s.log.push({ t: s.time, ok: true }) } }
      else v.work = 0
      v.flash = Math.max(0, v.flash - dt)
    }
    s.acc += dt * (traffic / 10)
    while (s.acc >= 1) { s.acc--; s.dots.push({ id: s.next++, t: 0, to: null, lost: 0 }) }
    const lose = (d: Dot, full = false) => { d.lost = 0.45; s.log.push({ t: s.time, ok: false, full }); s.calm = 0 }
    for (const d of s.dots) {
      if (d.lost) { d.lost -= dt; if (d.lost <= 0) d.t = 9; continue }
      d.t += dt / 0.55
      if (d.t >= 1 && d.to === null) {
        const up = s.servers.filter((v) => !v.known)
        if (!up.length) { d.t = 1; lose(d); continue }
        const load = (v: Srv) => v.q + s.dots.filter((x) => x.to === v.id && !x.lost && x.t < 2).length
        const pick = algo === 'rr' ? up[s.rr++ % up.length] : up.reduce((a, b) => (load(b) < load(a) ? b : a))
        d.to = pick.id
      }
      if (d.t >= 2) {
        const v = s.servers.find((x) => x.id === d.to)
        if (!v || v.down || v.q >= LIMIT) { d.t = 2; if (v) v.flash = 0.3; lose(d, !!v && !v.down) }
        else { v.q++; d.t = 9 }
      }
    }
    s.dots = s.dots.filter((d) => d.t < 9)
    s.log = s.log.filter((l) => s.time - l.t < 4)
    s.calm += dt
    if (s.calm < 4.1) return // as long as the log remembers a dropped request
    if (step === 2 ? s.servers.some((v) => v.known) : step === 3 ? algo === 'lc' : fixed) done()
  }

  const s = sim.current
  const toggle = (id: number) => {
    const v = s.servers.find((x) => x.id === id)!
    if (v.down) { v.down = 0; v.known = false } else { v.down = Math.max(0.001, s.time); v.q = 0 }
    s.calm = 0
    frame((n) => n + 1)
  }
  const change = (f: () => void) => { f(); s.calm = 0; s.log = []; setFixed(true); frame((n) => n + 1) }
  const more = () => change(() => s.servers.push(mk(s.servers.length)))
  const bigger = () => change(() => { s.servers[0].cap = 9 })

  const W = narrow ? 380 : 700, H = 330
  const lb = narrow ? 128 : 250, sx = narrow ? 214 : 470, cw = narrow ? 160 : 218
  const n = s.servers.length, gap = Math.min(76, (H - 10) / n), top = H / 2 - (gap * n) / 2
  const yOf = (id: number | null) => (id === null ? H / 2 : top + gap * id + gap / 2)
  const bad = s.log.filter((l) => !l.ok).length
  const good = s.log.length - bad
  const lossy = s.log.length > 3 && bad > 0
  const known = s.servers.some((v) => v.known), down = s.servers.some((v) => v.down)

  return (
    <div className="lab">
      <div className="board sim" ref={box}>
        <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Live traffic from visitors, through a load balancer, to the servers">
          <g stroke="var(--line)" strokeWidth="3.5" fill="none">
            <path d={`M40 ${H / 2}H${lb}`} />
            {s.servers.map((v) => <path key={v.id} d={`M${lb} ${H / 2}L${sx} ${yOf(v.id)}`} strokeDasharray={v.known ? '3 9' : undefined} />)}
          </g>
          {s.dots.map((d) => {
            const p = d.t < 1 ? d.t : d.t - 1
            const x = d.t < 1 ? 58 + (lb - 58) * p : lb + (sx - lb) * Math.min(1, p)
            const y = d.t < 1 ? H / 2 : H / 2 + (yOf(d.to) - H / 2) * Math.min(1, p)
            return d.lost
              ? <path key={d.id} d={`M${x - 16} ${y - 7}l14 14M${x - 2} ${y - 7}l-14 14`} stroke="var(--bad)" strokeWidth="6" transform={`translate(-4 ${(0.45 - d.lost) * 50})`} />
              : <rect key={d.id} x={x - 8} y={y - 6.5} width="16" height="13" rx="3" fill="var(--yellow)" stroke="var(--line)" strokeWidth="3" />
          })}
          <g transform={`translate(${narrow ? 4 : 10} ${H / 2 - 30})`}><Machine k="user" width="56" height="56" lamp="var(--sky)" /></g>
          <g transform={`translate(${lb - 32} ${H / 2 - 34})`}><Machine k="gate" width="64" height="64" lamp="var(--pink)" /></g>
          <text x={lb} y={H / 2 + 50} textAnchor="middle" fontSize="15">Balancer</text>
          {s.servers.map((v) => {
            const y = yOf(v.id) - gap / 2 + 4, h = gap - 8
            const f = v.q / LIMIT
            return (
              <g key={v.id} {...(step === 2 && { className: 'hit', role: 'button', tabIndex: 0, 'aria-label': `Server ${v.name}: ${v.down ? 'down. Press to repair' : 'running. Press to crash'}`, onClick: () => toggle(v.id), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(v.id) } } })}>
                <rect className={`card ${v.down || v.flash ? 'dead' : ''}`} x={sx} y={y} width={cw} height={h} rx="12" fill={v.down || v.flash ? 'var(--bad)' : 'var(--sheet)'} stroke="var(--line)" strokeWidth="3.5" />
                <g transform={`translate(${sx + 8} ${y + h / 2 - 20})`}><Machine k="server" width="40" height="40" off={!!v.down} /></g>
                <text x={sx + 56} y={y + h / 2 - 5} fontSize="16" style={v.down || v.flash ? { fill: 'var(--ink)' } : undefined}>{v.name}{v.cap === 2 ? ', slow' : v.cap === 9 ? ', big' : ''}{v.down ? (v.known ? ': skipped' : ': down!') : ''}</text>
                <rect x={sx + 56} y={y + h / 2 + 4} width={cw - 72} height="15" rx="7.5" fill="var(--sunk)" stroke="var(--line)" strokeWidth="3" />
                {!v.down && <rect x={sx + 57.5} y={y + h / 2 + 5.5} width={(cw - 75) * Math.min(1, f)} height="12" rx="6" fill={f > 0.8 ? 'var(--bad)' : f > 0.45 ? 'var(--yellow)' : 'var(--court)'} />}
              </g>
            )
          })}
        </svg>
        <button type="button" className="sim-pause" aria-label={play ? 'Pause the traffic' : 'Start the traffic'} onClick={() => setPlay(!play)}>{play ? <Pause /> : <Play />}</button>
      </div>
      {lossy ? <Say mood="bad" b={down ? 'Some requests hit the dead server.' : 'Some requests are dropped.'}>{down ? 'Wait. The balancer will notice.' : step === 3 ? (algo === 'lc' ? 'B is still clearing its queue.' : 'Server B gets as much work as the fast ones.') : 'There is too much work here.'}</Say>
        : <Say mood={good && (fixed || known || algo === 'lc') ? 'good' : ''} b={good ? 'Everybody gets an answer.' : undefined}>{!good ? 'Here come the visitors.' : known ? 'The balancer skips the dead one.' : algo === 'lc' ? 'Slow B gets less work, and that is fair.' : ''}</Say>}
      <div className="picks">
        {step === 0 && <><button type="button" className="btn" disabled={fixed} onClick={bigger}>Buy a bigger server</button><button type="button" className="btn" disabled={fixed} onClick={more}>Add a second server</button></>}
        {step === 1 && <button type="button" className="btn hot" disabled={n >= 4} onClick={more}><Plus />Add a server</button>}
        {step === 3 && ([['rr', 'Take turns'], ['lc', 'Ask who is free']] as const).map(([v, l]) => <button key={v} type="button" className="btn" aria-pressed={algo === v} onClick={() => { setAlgo(v); s.calm = 0; s.log = [] }}>{l}</button>)}
      </div>
    </div>
  )
}

export default function ScaleLab(p: LabProps) {
  if (p.step < 4) return <Traffic {...p} />
  if (p.step === 4) return (
    <Beats done={p.done} start="Three servers. Any of them may answer you." beats={[
      ['Put a mug in your basket', 'Server A remembers it.', 'It wrote that down in its own memory.'],
      ['Open your basket', 'Empty!', 'This time server C answered, and it knows nothing about a mug.', 'bad'],
      ['Keep baskets in one shared place', 'Moved.', 'The servers do not remember anything themselves now.'],
      ['Open your basket again', 'There is your mug.', 'It does not matter which server answers.', 'good'],
    ]}>
      {(n) => <Row>{['A', 'B', 'C'].map((x) => <One key={x} pic={<Machine k="server" />} name={`Server ${x}`} note={n > 2 ? '' : x === 'A' && n ? 'Mug' : 'No basket'} on={(x === 'A' && n === 1) || (x === 'C' && n === 4)} bad={x === 'C' && n === 2} />)}<One pic={<Database size={52} />} name="Shared place" note={n > 2 ? 'Mug' : 'Not used'} on={n > 2} /></Row>}
    </Beats>
  )
  return (
    <Beats done={p.done} start="Everybody reads from one database, and it is too busy." beats={[
      ['Add a copy for reading', 'Better.', 'Two of them share the reading now.'],
      ['Add one more copy', 'Calm.', 'Writing still goes to the main one. Only reading is shared.', 'good'],
    ]}>
      {(n) => <div className="meters">{['Main', 'Copy 1', 'Copy 2'].map((x, i) => { const v = [1.5, 0.8, 0.55][n]; return <Bar key={x} name={x} v={i <= n ? v : 0} bad={v > 1} show={i > n ? 'None yet' : v > 1 ? 'Too busy' : `${Math.round(v * 100)}%`} /> })}</div>}
    </Beats>
  )
}
