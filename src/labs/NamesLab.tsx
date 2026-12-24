import { useRef, useState } from 'react'
import { animate } from 'motion'
import { Lock, LockOpen, Search } from 'lucide-react'
import { Machine, Pip, type MachineKind } from '../ui/art'
import { reduced, sleep } from '../ui/bits'
import { Beats, Choose, Go, One, Row, Say, useRun } from './kit'
import type { LabProps } from './types'

const stops: [MachineKind, string, string, string][] = [
  ['user', 'Your computer', 'Do I know it already?', 'No'],
  ['worker', 'Resolver', 'I will ask around for you.', 'Asking'],
  ['book', 'Root server', 'Who looks after .example?', 'That desk'],
  ['book', 'The .example desk', 'Who looks after shop.example?', 'That one'],
  ['server', 'Name server for shop.example', 'What is the address?', '203.0.113.7'],
]
function Lookup({ known, done }: { known: boolean; done: () => void }) {
  const [at, setAt] = useState(-1)
  const [over, setOver] = useState(false)
  const [busy, run] = useRun()
  const look = () => run(async (live) => {
    setOver(false)
    for (let i = 0; i < (known ? 1 : stops.length); i++) { setAt(i); await sleep(known ? 250 : 700); if (!live()) return }
    setOver(true); done()
  })
  return (
    <div className="lab">
      <ol className="board chain">
        {stops.map(([k, n, q, a], i) => (
          <li key={n} className={`${at === i && busy ? 'on' : ''} ${over && i === (known ? 0 : 4) ? 'ok' : ''}`} style={{ opacity: known && i ? 0.4 : 1 }}>
            <Machine k={k} lamp={k === 'book' ? 'var(--pink)' : 'var(--sky)'} />
            <div><b>{n}</b><p>{known && !i ? 'I remember this one.' : q}</p></div>
            <span className="cap">{known ? (over && !i ? '203.0.113.7' : '') : i < at || over ? a : ''}</span>
          </li>
        ))}
      </ol>
      {over ? known ? <Say mood="good" b="Instant.">The answer was here, so nobody else was asked.</Say> : <Say mood="good" b="Found it.">The last one knew the number.</Say>
        : <Say>{busy ? 'Asking…' : known ? 'You looked this name up a minute ago.' : 'Nobody knows every name.'}</Say>}
      <div className="lab-row"><Go busy={busy} onClick={look}><Search />{known ? 'Look it up again' : 'Look up shop.example'}</Go></div>
    </div>
  )
}

const secret = 'My PIN is 4821'
function Snoop({ safe, done }: { safe: boolean; done: () => void }) {
  const [over, setOver] = useState(false)
  const [busy, run] = useRun()
  const pip = useRef<SVGSVGElement>(null)
  const send = () => run(async (live) => {
    setOver(false)
    const el = pip.current!
    if (!reduced()) await animate(el, { x: [-60, el.parentElement!.clientWidth + 10] }, { duration: 1.3, ease: 'linear' })
    else await sleep(200)
    if (live()) { setOver(true); done() }
  })
  return (
    <div className="lab">
      <div className="board">
        <div className="snoop">
          <Machine k="user" lamp="var(--sky)" />
          <div className={`pipe ${safe ? 'sealed' : ''}`}><Pip ref={pip} fill={safe ? 'var(--lime)' : '#fff'} style={{ transform: 'translateX(-60px)' }} /></div>
          <Machine k="server" />
        </div>
        <div className="notebook"><span className="cap">What the snooper sees</span><p>{over ? (safe ? 'q7Rk9+xW2mVbT4hZpa8N/cYe3GdUs' : secret) : ''}</p></div>
      </div>
      {over ? safe ? <Say mood="good" b="Nonsense.">They know you talked to shop.example. They do not know what you said.</Say> : <Say mood="bad" b="Every word, readable.">Anybody on the way could do this.</Say>
        : <Say>Your message is: “{secret}”.</Say>}
      <div className="lab-row"><Go busy={busy} onClick={send}>{safe ? <Lock /> : <LockOpen />}Send it with {safe ? 'HTTPS' : 'HTTP'}</Go></div>
    </div>
  )
}

export default function NamesLab({ step, done }: LabProps) {
  if (step === 0) return (
    <Beats done={done} start="The name points to the old server." beats={[['Move to a new server', 'Same name, new number.', 'Visitors still type shop.example. Nobody had to learn anything.', 'good']]}>
      {(n) => <Row><One pic={<Machine k="user" lamp="var(--sky)" />} name="shop.example" note={`points to ${n ? '198.51.100.4' : '203.0.113.7'}`} /><One pic={<Machine k="server" off={n > 0} />} name="Old server" note="203.0.113.7" on={!n} /><One pic={<Machine k="server" />} name="New server" note="198.51.100.4" on={n > 0} /></Row>}
    </Beats>
  )
  if (step < 3) return <Lookup known={step === 2} done={done} />
  if (step < 5) return <Snoop safe={step === 4} done={done} />
  return (
    <Choose done={done} start="Both say they are shop.example." options={[
      ['The first one', 'Stop!', 'Nobody you trust signed this. Your browser would show a big warning.', 'bad'],
      ['The second one', 'That is the real one.', 'An authority your browser trusts has checked it.', 'good'],
    ]}>
      {(pick) => <Row><One pic={<Lock size={44} />} name="shop.example" note="Signed by: shop.example itself" bad={pick === 0} /><One pic={<Lock size={44} />} name="shop.example" note="Signed by: Let’s Encrypt" on={pick === 1} /></Row>}
    </Choose>
  )
}
