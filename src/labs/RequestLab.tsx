import { useRef, useState } from 'react'
import { animate } from 'motion'
import { CornerDownLeft } from 'lucide-react'
import { Machine, Pip } from '../ui/art'
import { reduced, sleep } from '../ui/bits'
import { Bar, Choose, Go, Say, useRun } from './kit'
import type { LabProps } from './types'

/** Where the letter flies on each leg, as positions 0 to 3 */
const address = [0, 1, 0], hello = [0, 2, 0, 2, 0], ask = [0, 2], work = [2, 3, 2], back = [2, 0]
const trips: [label: string, legs: number[][], bold: string, text: string][] = [
  ['Press Enter', [address, hello, ask, work, back], 'There and back.', 'You asked, and a page came home. That was one request.'],
  ['Find the address', [address], 'DNS says 203.0.113.7.', 'Now the browser knows where to go.'],
  ['Say hello', [hello], 'Two trips, there and back.', 'And no page has been sent yet. That is why distance hurts.'],
  ['Ask for the page', [ask, work], 'The server asked the database.', 'Now it has what it needs to build your page.'],
  ['Bring it home', [back], '200: here you go.', 'The page is on your screen.'],
]

function Trip({ step, done }: LabProps) {
  const [label, legs, bold, text] = trips[step]
  const [at, setAt] = useState<number[]>([])
  const [over, setOver] = useState(false)
  const [busy, run] = useRun()
  const pip = useRef<HTMLDivElement>(null)
  const from = legs[0][0]
  const go = () => run(async (live) => {
    setOver(false)
    for (const leg of legs) {
      setAt(leg)
      const x = leg.map((p) => `${p * 100}%`)
      if (reduced()) { pip.current!.style.transform = `translateX(${x.at(-1)})`; await sleep(300) }
      else await animate(pip.current!, { x }, { duration: 0.45 * (leg.length - 1) + 0.2, ease: 'linear' })
      if (!live()) return
    }
    setAt([]); setOver(true); done()
  })
  return (
    <div className="lab">
      <div className="board lane">
        <div className="walker" ref={pip} style={{ transform: `translateX(${from * 100}%)` }}><Pip mood={over ? 'yay' : 'ok'} /></div>
        {([['user', 'You', 'var(--sky)'], ['book', 'DNS', 'var(--pink)'], ['server', 'Server', 'var(--lilac)'], ['db', 'Database', 'var(--orange)']] as const).map(([k, l, c], i) => (
          <div key={k} className={`stop ${at.includes(i) ? 'on' : ''}`}><Machine k={k} lamp={c} />{l}</div>
        ))}
      </div>
      {over ? <Say mood="good" b={bold}>{text}</Say> : <Say>{busy ? 'On the way…' : 'The letter is ready.'}</Say>}
      <div className="lab-row"><Go busy={busy} onClick={go}><CornerDownLeft />{label}</Go></div>
    </div>
  )
}

const times = [80, 770, 965]
export default function RequestLab(p: LabProps) {
  if (p.step < 5) return <Trip {...p} />
  return (
    <Choose all done={p.done} start="Each one loads the same page." options={[
      ['Server nearby', '80 ms.', 'It feels instant.', 'good'],
      ['Server far away', '770 ms.', 'Nearly all of it is travel. Every trip pays for the distance again.', 'bad'],
      ['Slow database', '965 ms.', 'Nearly all of it is waiting for one slow question. Moving the server would not help.', 'bad'],
    ]}>
      {(_, tried) => <div className="meters wide">{['Nearby', 'Far away', 'Slow database'].map((n, i) => <Bar key={n} name={n} v={tried.includes(i) ? times[i] / 965 : 0} bad={i > 0} show={tried.includes(i) ? `${times[i]} ms` : '?'} />)}</div>}
    </Choose>
  )
}
