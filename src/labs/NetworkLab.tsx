import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Send, X } from 'lucide-react'
import { Machine, Pip } from '../ui/art'
import { reduced, sleep } from '../ui/bits'
import { Go, Say, useRun, type Mood } from './kit'
import type { LabProps } from './types'

function Address({ done }: { done: () => void }) {
  const [tried, setTried] = useState<number[]>([])
  const parts = [['203.0.113', 'The street.', 'Routers read this part to find the right network.'], ['.7', 'The house.', 'This is machine number 7 on that network.']]
  const now = parts[tried.at(-1) ?? -1]
  const press = (i: number) => { setTried([...tried.filter((x) => x !== i), i]); if (tried.some((x) => x !== i)) done() }
  return (
    <div className="lab">
      <div className="board" style={{ padding: '44px 12px' }}><div className="addr">{parts.map(([t], i) => <button key={t} type="button" aria-pressed={now === parts[i]} onClick={() => press(i)}>{t}</button>)}</div></div>
      <Say b={now?.[1]}>{now ? now[2] : 'One address, two parts.'}</Say>
    </div>
  )
}

const doors: [number, string, string, string, Mood][] = [
  [22, 'Remote login', 'That is SSH.', 'It is for people who look after the server. Try another door.', ''],
  [443, 'Websites', 'Welcome!', 'Port 443 answers with web pages, safely encrypted.', 'good'],
  [5432, 'Database', 'Not for you.', 'Only the server’s own app may knock here. Try another door.', 'bad'],
]
function Doors({ done }: { done: () => void }) {
  const [open, setOpen] = useState(-1)
  const d = doors[open]
  return (
    <div className="lab">
      <div className="board doors">
        {doors.map(([n, l], i) => <button key={n} type="button" className="door" aria-pressed={open === i} onClick={() => { setOpen(i); if (n === 443) done() }}><span className="f"><Pip fill="var(--yellow)" mood="yay" /><i>{n}</i></span>{l}</button>)}
      </div>
      <Say mood={d?.[4]} b={d?.[2]}>{d ? d[3] : 'One computer, three doors.'}</Say>
    </div>
  )
}

const bits = 'MEET ME AT NOON!'.match(/.{1,2}/g)!
type Pk = { key: number; i: number; lost: boolean; again: boolean }
const sends: Record<number, { count: number; lose: number[]; retry: boolean; start: string; b: string; end: string; mood: Mood }> = {
  2: { count: 8, lose: [], retry: false, start: 'One message, cut into eight packets.', b: 'All eight arrived.', end: 'The server puts them back in order.', mood: 'good' },
  3: { count: 1, lose: [], retry: false, start: 'A, B and C are routers.', b: 'Three hops.', end: 'Each router only chose the next stop. None of them knew the whole way.', mood: 'good' },
  4: { count: 8, lose: [2, 5], retry: true, start: 'Two of these will get lost.', b: 'Everything arrived.', end: 'Two got lost, so TCP sent them again. Those were the pink ones.', mood: 'good' },
  5: { count: 8, lose: [2, 5], retry: false, start: 'Two of these will get lost.', b: 'Two holes, and UDP moved on.', end: 'No waiting, no second try. For a video call, that is fine.', mood: 'bad' },
}
function Wire({ step, done }: LabProps) {
  const s = sends[step]
  const [air, setAir] = useState<Pk[]>([])
  const [got, setGot] = useState<('in' | 'lost' | null)[]>([])
  const [over, setOver] = useState(false)
  const [busy, run] = useRun()
  const key = useRef(0)
  const go = () => run(async (live) => {
    setOver(false); setGot([]); setAir([])
    const result: ('in' | 'lost' | null)[] = bits.map(() => null)
    for (let round = 0, todo = bits.slice(0, s.count).map((_, i) => i); todo.length; round++) {
      for (const i of todo) {
        const pk = { key: ++key.current, i, lost: !round && s.lose.includes(i), again: round > 0 }
        setAir((a) => [...a, pk])
        void sleep(1100).then(() => {
          if (!live()) return
          setAir((a) => a.filter((p) => p.key !== pk.key))
          if (!pk.lost || !s.retry) { result[i] = pk.lost ? 'lost' : 'in'; setGot([...result]) }
        })
        await sleep(150)
        if (!live()) return
      }
      await sleep(1150)
      if (!live()) return
      todo = !round && s.retry ? s.lose : []
    }
    setOver(true); done()
  })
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
      {s.count > 1 && <div className="slots" role="img" aria-label={`The server has: ${got.map((g, i) => (g === 'in' ? bits[i] : g === 'lost' ? '(missing)' : '')).join('') || 'nothing yet'}`}>
        {bits.map((b, i) => <span key={i} className={got[i] ?? ''}>{got[i] === 'in' ? b : got[i] === 'lost' ? <X strokeWidth={4} /> : ''}</span>)}
      </div>}
      <Say mood={over ? s.mood : ''} b={over ? s.b : undefined}>{over ? s.end : busy ? 'On the way…' : s.start}</Say>
      <div className="lab-row"><Go busy={busy} onClick={go}><Send />{s.count > 1 ? 'Send the message' : 'Send one packet'}</Go></div>
    </div>
  )
}

export default function NetworkLab(p: LabProps) {
  return p.step === 0 ? <Address done={p.done} /> : p.step === 1 ? <Doors done={p.done} /> : <Wire {...p} />
}
