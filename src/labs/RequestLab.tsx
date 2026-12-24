import { useEffect, useRef, useState } from 'react'
import { animate } from 'motion'
import { CornerDownLeft } from 'lucide-react'
import { Machine, Pip } from '../ui/art'
import { reduced, Seg, sleep, Switch } from '../ui/bits'
import type { LabProps } from './types'

const TRIP = { near: 10, far: 90, moon: 240 }
type Dist = keyof typeof TRIP
const names = ['Find address', 'Say hello', 'Ask', 'Database', 'Send back']
/** Where Pip walks during each leg, as machine positions 0 to 3 */
const walks = [[0, 1, 0], [0, 2, 0, 2, 0], [0, 2], [2, 3, 2], [2, 0]]

export default function RequestLab({ step, onDid }: LabProps) {
  const [dist, setDist] = useState<Dist>('near')
  const [slow, setSlow] = useState(false)
  const [leg, setLeg] = useState(-1)
  const [shown, setShown] = useState(0)
  const pip = useRef<HTMLDivElement>(null)
  const run = useRef(0)

  const rtt = TRIP[dist]
  const ms = [20, rtt * 2, rtt / 2 + 10, slow ? 900 : 15, rtt / 2 + 5]
  const total = ms.reduce((a, b) => a + b)

  const walk = async (i: number, secs: number) => {
    const el = pip.current
    if (!el) return
    const x = walks[i].map((p) => `${p * 100}%`)
    if (reduced()) { el.style.transform = `translateX(${x.at(-1)})`; return sleep(350) }
    await animate(el, { x }, { duration: secs, ease: 'linear' })
  }

  const go = async (only?: number) => {
    const id = ++run.current
    if (only === undefined) setShown(0)
    for (let i = only ?? 0; i <= (only ?? 4); i++) {
      setLeg(i)
      if (only === undefined) setShown(i + 1)
      await walk(i, Math.min(2.4, Math.max(0.6, ms[i] / 260)))
      if (id !== run.current) return
    }
    setLeg(-1)
    if (only === undefined) {
      if (dist === 'moon') onDid('far')
      if (slow && ms[3] === Math.max(...ms)) onDid('slow')
    }
  }

  const change = () => { run.current++; setLeg(-1); setShown(0) }

  // Each step of the story shows its own part of the trip
  useEffect(() => {
    run.current++
    setLeg(-1)
    if (step >= 1 && step <= 4) { setShown(5); void go([0, 1, 3, 4][step - 1]) }
    return () => { run.current++ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  const on = leg < 0 ? [] : walks[leg]
  let start = 0
  return (
    <div className="lab">
      <div className="board lane">
        <div className="walker" ref={pip}><Pip /></div>
        {([['user', 'You', 'var(--sky)'], ['book', 'DNS', 'var(--pink)'], ['server', 'Server', 'var(--lilac)'], ['db', 'Database', 'var(--orange)']] as const).map(([k, l, c], i) => (
          <div key={k} className={`stop ${on.includes(i) ? 'on' : ''}`}><Machine k={k} lamp={c} />{l}</div>
        ))}
      </div>
      <div className="lab-row">
        <button type="button" className="btn hot" onClick={() => go()}><CornerDownLeft />Press Enter</button>
        <Seg label="Distance to the server" value={dist} onChange={(d) => { setDist(d); change() }} options={[['near', 'Same city'], ['far', 'Same continent'], ['moon', 'Other side of the world']]} />
        <Switch on={slow} onChange={(v) => { setSlow(v); change() }}>Slow database</Switch>
      </div>
      <div className="falls" aria-live="off">
        {names.map((n, i) => {
          const left = (start / total) * 100
          start += ms[i]
          const vis = i < shown
          return (
            <div key={n} className={`r ${leg === i ? 'on' : ''}`}>
              <span>{n}</span>
              <div className="t"><i style={{ left: `${left}%`, width: `${(ms[i] / total) * 100}%`, transform: `scaleX(${vis ? 1 : 0})`, transition: `transform ${vis ? 0.5 : 0}s var(--out)`, background: ms[i] > total * 0.4 ? 'var(--bad)' : undefined }} /></div>
              <output>{vis ? `${Math.round(ms[i])} ms` : ''}</output>
            </div>
          )
        })}
      </div>
      <p className="lab-note" aria-live="polite">
        {shown < 5 ? 'Press Enter to see where the time goes.' : <><b>{Math.round(total)} ms in total.</b> {slow && dist !== 'near' ? `Two problems at once: 900 ms in the slow query and about ${rtt * 3} ms of travel. Fix the bigger one first.` : slow ? 'The slow query dwarfs everything. Moving the server closer would barely help.' : dist === 'near' ? 'Quick enough to feel instant.' : 'Mostly travel. Every trip back and forth pays for the distance again.'}</>}
      </p>
    </div>
  )
}
