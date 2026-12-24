import { useEffect, useRef, useState } from 'react'
import { Minus, Pause, Play, Plus } from 'lucide-react'
import { Machine } from '../ui/art'
import { reduced, Seg, Slide } from '../ui/bits'
import type { LabProps } from './types'

/** One dot stands for ten requests. Rates below are in dots per second. */
type Srv = { id: number; name: string; cap: number; q: number; work: number; down: number; known: boolean; flash: number }
type Dot = { id: number; t: number; to: number | null; lost: number }
type Sim = { time: number; servers: Srv[]; dots: Dot[]; next: number; rr: number; acc: number; log: { t: number; ok: boolean; full?: boolean }[]; calm: number }
const LIMIT = 5, NOTICE = 1.6
const mk = (i: number): Srv => ({ id: i, name: 'ABCDE'[i], cap: i === 1 ? 2 : 4, q: 0, work: 0, down: 0, known: false, flash: 0 })
const fresh = (n = 3): Sim => ({ time: 0, servers: Array.from({ length: n }, (_, i) => mk(i)), dots: [], next: 1, rr: 0, acc: 0, log: [], calm: 0 })

export default function ScaleLab({ step, onDid }: LabProps) {
  const sim = useRef<Sim>(fresh())
  const [, frame] = useState(0)
  const [traffic, setTraffic] = useState(50)
  const [algo, setAlgo] = useState<'rr' | 'lc'>('rr')
  const [play, setPlay] = useState(() => !reduced())
  const [seen, setSeen] = useState(false)
  const [narrow, setNarrow] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const cfg = useRef({ traffic, algo, onDid })
  cfg.current = { traffic, algo, onDid }

  useEffect(() => {
    sim.current = fresh(step === 0 ? 1 : 3)
    setTraffic([30, 60, 60, 90, 70, 70][step] ?? 60)
    setAlgo('rr')
    frame((n) => n + 1)
  }, [step])
  useEffect(() => { sim.current.calm = 0 }, [traffic, algo])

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
    const s = sim.current, { traffic, algo, onDid } = cfg.current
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
    if (s.log.filter((l) => l.full).length > 3 && s.servers.every((v) => !v.down)) onDid('drop')
    if (s.calm > 5 && s.servers.some((v) => v.known)) onDid('survive')
    if (s.calm > 5 && algo === 'lc' && s.servers[1] && !s.servers[1].down && traffic / s.servers.length > 20) onDid('least')
  }

  const s = sim.current
  const toggle = (id: number) => {
    const v = s.servers.find((x) => x.id === id)!
    if (v.down) { v.down = 0; v.known = false } else { v.down = Math.max(0.001, s.time); v.q = 0 }
    s.calm = 0
    frame((n) => n + 1)
  }
  const resize = (d: number) => {
    if (d > 0) s.servers.push(mk(s.servers.length)); else s.servers.pop()
    s.calm = 0
    frame((n) => n + 1)
  }

  const W = narrow ? 380 : 700, H = 330
  const lb = narrow ? 128 : 250, sx = narrow ? 214 : 470, cw = narrow ? 160 : 218
  const n = s.servers.length, gap = Math.min(76, (H - 10) / n), top = H / 2 - (gap * n) / 2
  const yOf = (id: number | null) => (id === null ? H / 2 : top + gap * id + gap / 2)
  const bad = s.log.filter((l) => !l.ok).length
  const good = s.log.length - bad
  const lossy = s.log.length > 3 && bad > 0
  const cap = s.servers.filter((v) => !v.down).reduce((a, v) => a + v.cap * 10, 0)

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
              <g key={v.id} className="hit" role="button" tabIndex={0} aria-label={`Server ${v.name}: ${v.down ? 'down. Press to repair' : 'running. Press to crash'}`} onClick={() => toggle(v.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(v.id) } }}>
                <rect className={`card ${v.down || v.flash ? 'dead' : ''}`} x={sx} y={y} width={cw} height={h} rx="12" fill={v.down || v.flash ? 'var(--bad)' : 'var(--sheet)'} stroke="var(--line)" strokeWidth="3.5" />
                <g transform={`translate(${sx + 8} ${y + h / 2 - 20})`}><Machine k="server" width="40" height="40" off={!!v.down} /></g>
                <text x={sx + 56} y={y + h / 2 - 5} fontSize="16" style={v.down || v.flash ? { fill: 'var(--ink)' } : undefined}>{v.name}{v.cap === 2 ? ', slow' : ''}{v.down ? (v.known ? ': skipped' : ': down!') : ''}</text>
                <rect x={sx + 56} y={y + h / 2 + 4} width={cw - 72} height="15" rx="7.5" fill="var(--sunk)" stroke="var(--line)" strokeWidth="3" />
                {!v.down && <rect x={sx + 57.5} y={y + h / 2 + 5.5} width={(cw - 75) * Math.min(1, f)} height="12" rx="6" fill={f > 0.8 ? 'var(--bad)' : f > 0.45 ? 'var(--yellow)' : 'var(--court)'} />}
              </g>
            )
          })}
        </svg>
      </div>
      <div className="lab-row">
        <span className="cap">Press a server to crash or repair it.</span>
        <span className="count" role="group" aria-label="Number of servers">
          <button type="button" aria-label="Remove a server" disabled={n <= 1} onClick={() => resize(-1)}><Minus /></button>
          <output>{n}</output>
          <button type="button" aria-label="Add a server" disabled={n >= 5} onClick={() => resize(1)}><Plus /></button>
        </span>
        <button type="button" className="btn small" onClick={() => setPlay(!play)}>{play ? <Pause /> : <Play />}{play ? 'Pause' : 'Play'}</button>
      </div>
      <div className="lab-grid" style={{ alignItems: 'end' }}>
        <Slide label="Traffic" min={10} max={200} step={10} value={traffic} show={`${traffic} requests/s`} onChange={setTraffic} />
        <Seg label="How to share requests" value={algo} onChange={setAlgo} options={[['rr', 'Round robin'], ['lc', 'Least connections']]} />
      </div>
      <p className="sr" role="status">{lossy ? 'Some requests are failing.' : good ? 'Every request is getting through.' : ''}</p>
      <p className={`verdict ${lossy ? 'bad' : ''}`}>
        <span><b>{lossy ? `${Math.max(1, Math.round((bad / s.log.length) * 100))}% of requests are failing.` : good ? 'Every request is getting through.' : 'Waiting for traffic.'}</b> {lossy && traffic > cap ? `${traffic} arriving, room for ${cap}. Add a server or slow the traffic.` : lossy ? 'There is room overall, but some requests are going to a dead or overloaded server.' : `${traffic} arriving, room for ${cap} a second.`}</span>
      </p>
    </div>
  )
}
