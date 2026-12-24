import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Send, X } from 'lucide-react'
import { Machine, Pip } from '../ui/art'
import { reduced, Seg, sleep, Slide } from '../ui/bits'
import type { LabProps } from './types'

const parts = [
  ['203.0.113', 'The network. Routers read this part to find the right neighbourhood.'],
  ['.7', 'The machine. This is house number 7 on that network.'],
  [':443', 'The port. Which door to knock on once you have arrived.'],
] as const
const doors = [
  [22, 'SSH', 'Remote login. You will walk through this one in hop 5.'],
  [80, 'HTTP', 'Plain web pages. Today it mostly sends you to 443.'],
  [443, 'HTTPS', 'Encrypted web pages. Nearly everything you browse.'],
  [5432, 'Postgres', 'A database. On a careful server, only its own app can knock here.'],
] as const

const TEXT = 'MEET ME AT NOON!'
const bits = TEXT.match(/.{1,2}/g)!
type Pk = { key: number; i: number; lost: boolean; again: boolean }

export default function NetworkLab({ step, onDid }: LabProps) {
  const [part, setPart] = useState(0)
  const [door, setDoor] = useState<number | null>(null)
  const [mode, setMode] = useState<'tcp' | 'udp'>('tcp')
  const [loss, setLoss] = useState(20)
  const [air, setAir] = useState<Pk[]>([])
  const [got, setGot] = useState<('in' | 'lost' | null)[]>(bits.map(() => null))
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle')
  const [resent, setResent] = useState(0)
  const run = useRef(0)
  const key = useRef(0)

  const reset = () => { run.current++; setAir([]); setGot(bits.map(() => null)); setState('idle'); setResent(0) }
  useEffect(() => { if (step === 5) { setMode('udp'); setLoss((l) => Math.max(l, 30)) } else if (step === 4) setMode('tcp'); reset() }, [step])
  useEffect(() => () => { run.current++ }, [])

  const send = async () => {
    if (state === 'busy') return
    reset()
    const id = run.current
    setState('busy')
    let todo = bits.map((_, i) => i)
    let extra = 0
    const result: ('in' | 'lost' | null)[] = bits.map(() => null)
    for (let round = 0; todo.length; round++) {
      const missed: number[] = []
      for (const i of todo) {
        // After several rounds let everything through, so a lesson always ends
        const lost = round < 5 && Math.random() * 100 < loss
        const pk = { key: ++key.current, i, lost, again: round > 0 }
        if (lost) missed.push(i)
        setAir((a) => [...a, pk])
        void sleep(1100).then(() => {
          if (id !== run.current) return
          setAir((a) => a.filter((p) => p.key !== pk.key))
          if (!lost || mode === 'udp') { result[i] = lost ? 'lost' : 'in'; setGot([...result]) }
        })
        await sleep(150)
        if (id !== run.current) return
      }
      await sleep(1150)
      if (id !== run.current) return
      if (mode === 'udp') break
      todo = missed
      extra += missed.length
      setResent(extra)
    }
    setState('done')
    if (mode === 'udp' && result.includes('lost')) onDid('udp-gap')
    if (mode === 'tcp' && loss >= 30) onDid('tcp-ok')
  }

  if (step === 0) return (
    <div className="lab">
      <div className="board" style={{ padding: '44px 12px' }}>
        <div className="addr">{parts.map(([t], i) => <button key={t} type="button" aria-pressed={i === part} onClick={() => setPart(i)}>{t}</button>)}</div>
      </div>
      <p className="verdict" aria-live="polite"><Pip fill="var(--sky)" /><span>{parts[part][1]}</span></p>
      <p className="lab-note">Press each part of the address to see what it does. Where the network ends and the machine begins can vary; this is the most common split.</p>
    </div>
  )

  if (step === 1) {
    const d = doors.find((x) => x[0] === door)
    return (
      <div className="lab">
        <div className="board doors">
          {doors.map(([n, l]) => (
            <button key={n} type="button" className="door" aria-pressed={door === n} onClick={() => { setDoor(n); if (n === 22) onDid('ssh-door') }}>
              <span className="f"><Pip fill="var(--yellow)" mood="yay" /><i>{n}</i></span>{l}
            </button>
          ))}
        </div>
        <p className="verdict" aria-live="polite"><Pip /><span>{d ? <><b>Port {d[0]}.</b> {d[2]}</> : 'Pick a door on 203.0.113.7 and knock.'}</span></p>
      </div>
    )
  }

  const lostCount = got.filter((g) => g === 'lost').length
  return (
    <div className="lab">
      <div className="board wire">
        <Machine k="user" lamp="var(--sky)" />
        <div className="mid">
          {['A', 'B', 'C'].map((r) => <span key={r} className="router">{r}</span>)}
          <AnimatePresence>
            {air.map((p) => (
              <motion.span
                key={p.key} className={`pk ${p.again ? 'again' : ''}`}
                initial={{ left: '-8%', y: 0, opacity: 1 }}
                animate={p.lost ? { left: ['-8%', '44%', '50%'], y: [0, 0, 130], rotate: [0, 0, 70] } : { left: '94%', y: reduced() ? 0 : [0, -26, 0, -26, 0, -26, 0] }}
                exit={{ opacity: 0, transition: { duration: 0.08 } }}
                transition={{ duration: 1.1, ease: 'linear', times: p.lost ? [0, 0.55, 1] : undefined }}
              >{bits[p.i]}</motion.span>
            ))}
          </AnimatePresence>
        </div>
        <Machine k="server" />
      </div>
      <div>
        <p className="cap" style={{ marginBottom: 6 }}>What the server has received</p>
        <div className="slots" role="img" aria-label={got.map((g, i) => (g === 'in' ? bits[i] : g === 'lost' ? '(missing)' : '')).join('') || 'Nothing yet'}>
          {bits.map((b, i) => <span key={i} className={got[i] ?? ''}>{got[i] === 'in' ? b : got[i] === 'lost' ? <X strokeWidth={4} /> : ''}</span>)}
        </div>
      </div>
      <div className="lab-row">
        <button type="button" className="btn hot" onClick={send} aria-disabled={state === 'busy' || undefined}><Send />{state === 'busy' ? 'Sending' : 'Send the message'}</button>
        <Seg label="Protocol" value={mode} onChange={(m) => { setMode(m); reset() }} options={[['tcp', 'TCP'], ['udp', 'UDP']]} />
      </div>
      <Slide label="Packets lost on the way" min={0} max={60} step={5} value={loss} show={`${loss}%`} onChange={(n) => { setLoss(n); reset() }} />
      <p className="lab-note" aria-live="polite">
        {state === 'done'
          ? mode === 'tcp'
            ? <><b>All of it arrived.</b> {resent ? `${resent} lost ${resent === 1 ? 'packet was' : 'packets were'} sent again. Those are the pink ones.` : 'Nothing was lost this time. Turn the loss up.'}</>
            : <><b>{lostCount ? `${lostCount} ${lostCount === 1 ? 'piece' : 'pieces'} missing, and UDP moved on.` : 'You got lucky: nothing was lost.'}</b> {lostCount ? 'No waiting, no second try.' : 'Send again, or turn the loss up.'}</>
          : 'Eight packets, two letters each, through routers A, B and C.'}
      </p>
    </div>
  )
}
