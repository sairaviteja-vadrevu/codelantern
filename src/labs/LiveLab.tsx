import { useRef, useState } from 'react'
import { animate } from 'motion'
import { Check, X } from 'lucide-react'
import { Machine, Pip } from '../ui/art'
import { reduced, sleep } from '../ui/bits'
import { Beats, Go, One, Row, useRun } from './kit'
import type { LabProps } from './types'

type Result = 'ok' | 'timeout' | 'refused' | 'bad'
const pages: Record<Result, [string, string]> = {
  ok: ['200 OK', 'The page loads. Everybody let the visitor through.'],
  timeout: ['This site took too long to respond', 'The firewall stayed silent. Nobody even said no.'],
  refused: ['Connection refused', 'The door is open now, but nobody sits at the desk. Nginx is next.'],
  bad: ['502 Bad Gateway', 'Nginx is there, but the app behind it is not.'],
}
/** What the one button does, in order */
type Act = 'visit' | 'port' | 'nginx' | 'crash' | 'auto' | 'heal'
const labels: Record<Act, string> = { visit: 'Visit the site', port: 'Open port 443', nginx: 'Start Nginx', crash: 'Crash the app', auto: 'Switch on the restarter', heal: 'Crash the app again' }
const plans: Act[][] = [['visit'], ['port', 'visit'], ['nginx', 'visit'], ['crash', 'visit', 'auto', 'heal', 'visit']]

function Gates({ step, done }: LabProps) {
  const plan = plans[step]
  const [n, setN] = useState(0)
  const [port, setPort] = useState(step > 1)
  const [nginx, setNginx] = useState(step > 2)
  const [app, setApp] = useState(true)
  const [auto, setAuto] = useState(false)
  const [res, setRes] = useState<Result | null>(null)
  const [busy, run] = useRun()
  const pip = useRef<HTMLDivElement>(null)

  const go = () => run(async (live) => {
    const act = plan[Math.min(n, plan.length - 1)]
    setRes(null)
    pip.current!.style.transform = 'none'
    if (act === 'port') setPort(true)
    if (act === 'nginx') setNginx(true)
    if (act === 'crash') setApp(false)
    if (act === 'auto') { setAuto(true); setApp(true) }
    if (act === 'heal') { setApp(false); await sleep(1500); if (!live()) return; setApp(true) }
    if (act === 'visit') {
      const reach = !port ? 1 : !nginx ? 2 : 3
      if (reduced()) { pip.current!.style.transform = `translateX(${reach * 100}%)`; await sleep(300) }
      else await animate(pip.current!, { x: ['0%', `${reach * 100}%`] }, { duration: 0.35 * reach, ease: 'linear' })
      if (!port) await sleep(700)
      if (!live()) return
      setRes(!port ? 'timeout' : !nginx ? 'refused' : !app ? 'bad' : 'ok')
    }
    setN((x) => x + 1)
    if (n + 1 >= plan.length) done()
  })
  return (
    <div className="lab">
      <div className="board gates">
        <div className="walker" ref={pip}><Pip mood={res && res !== 'ok' ? 'sad' : res ? 'yay' : 'ok'} /></div>
        <div className="g"><Machine k="user" lamp="var(--sky)" />Visitor</div>
        <div className="g"><Machine k="gate" off={!port} lamp="var(--yellow)" />Firewall<span className="cap">{port ? 'Open' : 'Closed'}</span></div>
        <div className="g"><Machine k="server" off={!nginx} />Nginx<span className="cap">{nginx ? 'Running' : 'Stopped'}</span></div>
        <div className="g"><Machine k="worker" off={!app} lamp="var(--pink)" />Your app<span className="cap">{app ? (auto ? 'Watched' : 'Running') : auto ? 'Restarting' : 'Crashed'}</span></div>
      </div>
      <div className="screen">
        <div className="u">https://shop.example</div>
        <div className="p" aria-live="polite" style={res ? { background: res === 'ok' ? 'var(--court)' : 'var(--bad)', color: 'var(--ink)' } : undefined}>
          {res ? <><Pip mood={res === 'ok' ? 'yay' : 'sad'} /><div><b>{pages[res][0]}</b><p>{pages[res][1]}</p></div></> : <p style={{ margin: 0 }}>{busy ? 'Wait…' : 'This is what your visitor sees.'}</p>}
        </div>
      </div>
      <div className="lab-row"><Go busy={busy} onClick={go}>{labels[plan[Math.min(n, plan.length - 1)]]}</Go></div>
    </div>
  )
}

export default function LiveLab(p: LabProps) {
  if (p.step < 4) return <Gates {...p} />
  if (p.step === 4) return (
    <Beats done={p.done} start="It works on your laptop. Will it work on the server?" beats={[
      ['Run it on the server', 'It breaks.', 'The laptop has Node 24. The server has Node 18.', 'bad'],
      ['Pack it in a container', 'Packed.', 'Your app and Node 24 now travel together.'],
      ['Run it again', 'It works.', 'The same box runs the same way everywhere.', 'good'],
    ]}>
      {(n) => <Row><One pic={<Machine k="user" lamp="var(--sky)" />} name="Your laptop" note={n > 1 ? 'Container with Node 24' : 'Node 24'} on /><One pic={<Machine k="server" off={n === 1} />} name="The server" note={n === 3 ? 'Container with Node 24' : 'Node 18'} bad={n === 1} on={n === 3} /></Row>}
    </Beats>
  )
  return (
    <Beats done={p.done} start="A robot waits for your code." beats={[
      ['Push good code', 'It is live.', 'The tests passed, so the robot put it online. You did nothing else.', 'good'],
      ['Push a mistake', 'Stopped in time.', 'A test failed, so visitors never saw it. The old version is still live.', 'good'],
    ]}>
      {(n) => <Row><One pic={<Machine k="user" lamp="var(--sky)" />} name="You push" note={n === 2 ? 'Version 3' : 'Version 2'} on={n > 0} /><One pic={n === 2 ? <X size={52} strokeWidth={3} /> : <Check size={52} strokeWidth={3} />} name="Tests" note={!n ? 'Waiting' : n === 2 ? 'Failed' : 'Passed'} on={n === 1} bad={n === 2} /><One pic={<Machine k="server" />} name="Live" note={n ? 'Version 2' : 'Version 1'} on={n > 0} /></Row>}
    </Beats>
  )
}
