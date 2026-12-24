import { useEffect, useRef, useState } from 'react'
import { animate } from 'motion'
import { Lock, LockOpen, Search } from 'lucide-react'
import { Machine, Pip, type MachineKind } from '../ui/art'
import { reduced, Seg, sleep } from '../ui/bits'
import type { LabProps } from './types'

const stops: [MachineKind, string, string, string][] = [
  ['user', 'Your computer', 'Have I looked this up lately?', 'No'],
  ['worker', 'Resolver', 'Your internet provider’s helper. It will ask around.', 'Asking'],
  ['book', 'Root server', 'Who looks after .example?', 'That desk'],
  ['book', 'The .example desk', 'Who looks after shop.example?', 'That one'],
  ['server', 'Name server for shop.example', 'What is the address?', '203.0.113.7'],
]

function scramble(s: string) {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghkmnpqrstuvwxyz23456789+/'
  let h = 7
  return Array.from({ length: Math.max(24, s.length + 14) }, (_, i) => {
    h = (h * 31 + (s.charCodeAt(i % Math.max(1, s.length)) || 9) + i * 17) >>> 0
    return abc[h % abc.length]
  }).join('')
}

function Lookup({ onDid }: { onDid: LabProps['onDid'] }) {
  const [at, setAt] = useState(-1)
  const [cached, setCached] = useState(false)
  const [msg, setMsg] = useState<null | 'chain' | 'cache'>(null)
  const run = useRef(0)
  useEffect(() => () => { run.current++ }, [])
  const busy = at >= 0 && !msg

  const look = async () => {
    if (busy) return
    const id = ++run.current
    setMsg(null)
    if (cached) { setAt(0); await sleep(250); if (id !== run.current) return; setMsg('cache'); onDid('cached'); return }
    for (let i = 0; i < stops.length; i++) { setAt(i); await sleep(650); if (id !== run.current) return }
    setMsg('chain'); setCached(true)
  }

  return (
    <div className="lab">
      <ol className="board chain">
        {stops.map(([k, n, q, a], i) => {
          const hit = i === 0 && msg === 'cache'
          const seen = msg === 'chain' || (i < at && !msg)
          return (
            <li key={n} className={`${at === i && busy ? 'on' : ''} ${(msg === 'chain' && i === 4) || hit ? 'ok' : ''}`}>
              <Machine k={k} lamp={k === 'book' ? 'var(--pink)' : 'var(--sky)'} />
              <div><b>{n}</b><p>{q}</p></div>
              <span className="cap">{hit ? '203.0.113.7' : seen ? a : i === 0 && cached ? 'Remembered' : ''}</span>
            </li>
          )
        })}
      </ol>
      <div className="lab-row">
        <button type="button" className="btn hot" onClick={look} aria-disabled={busy || undefined}><Search />Look up shop.example</button>
        <button type="button" className="btn" onClick={() => { if (!cached) return; run.current++; setCached(false); setMsg(null); setAt(-1) }} aria-disabled={!cached || undefined}>Forget the answer</button>
      </div>
      <p className="lab-note" aria-live="polite">
        {msg === 'chain' ? <><b>Found it, after asking four others.</b> Your computer now remembers the answer. Look it up again.</>
        : msg === 'cache' ? <><b>Instant.</b> The answer was already here, so nobody else was asked.</>
        : 'Follow the question from your computer to the one server that knows.'}
      </p>
    </div>
  )
}

function Snoop({ step, onDid }: LabProps) {
  const [text, setText] = useState('My PIN is 4821')
  const [mode, setMode] = useState<'http' | 'https'>(step >= 4 ? 'https' : 'http')
  const [note, setNote] = useState<{ text: string; mode: 'http' | 'https' } | null>(null)
  const pip = useRef<SVGSVGElement>(null)
  const run = useRef(0)
  useEffect(() => { setMode(step >= 4 ? 'https' : 'http'); setNote(null); return () => { run.current++ } }, [step])

  const send = async () => {
    const id = ++run.current
    setNote(null)
    const el = pip.current!
    if (!reduced()) await animate(el, { x: [-60, el.parentElement!.clientWidth + 10] }, { duration: 1.3, ease: 'linear' })
    else await sleep(200)
    if (id !== run.current) return
    setNote({ text: text || '(nothing)', mode })
    onDid(mode === 'http' ? 'read' : 'sealed')
  }

  return (
    <div className="lab">
      <div className="board">
        <div className="snoop">
          <Machine k="user" lamp="var(--sky)" />
          <div className={`pipe ${mode === 'https' ? 'sealed' : ''}`}><Pip ref={pip} fill={mode === 'https' ? 'var(--lime)' : '#fff'} style={{ transform: 'translateX(-60px)' }} /></div>
          <Machine k="server" />
        </div>
        <div className="notebook" aria-live="polite">
          <span className="cap">The snooper’s notebook</span>
          <p>{note ? (note.mode === 'http' ? note.text : scramble(note.text)) : ''}</p>
          {note && <span className="cap">{note.mode === 'http' ? 'Every word, readable.' : 'They know you talked to shop.example. They do not know what you said.'}</span>}
        </div>
      </div>
      <label className="slide"><span>Your message (it stays in this page)</span><input className="field" value={text} maxLength={60} onChange={(e) => { run.current++; setText(e.target.value) }} onKeyDown={(e) => e.key === 'Enter' && send()} /></label>
      <div className="lab-row">
        <button type="button" className="btn hot" onClick={send}>{mode === 'https' ? <Lock /> : <LockOpen />}Send it over {mode.toUpperCase()}</button>
        <Seg label="Connection" value={mode} onChange={(m) => { run.current++; setMode(m); setNote(null) }} options={[['http', 'HTTP'], ['https', 'HTTPS']]} />
      </div>
    </div>
  )
}

export default function NamesLab(p: LabProps) {
  return p.step < 3 ? <Lookup onDid={p.onDid} /> : <Snoop {...p} />
}
