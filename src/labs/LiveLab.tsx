import { useEffect, useRef, useState } from 'react'
import { animate } from 'motion'
import { Globe, Zap } from 'lucide-react'
import { Machine, Pip } from '../ui/art'
import { reduced, sleep, Switch } from '../ui/bits'
import type { LabProps } from './types'

type Result = 'ok' | 'timeout' | 'refused' | 'bad'
const pages: Record<Result, [string, string]> = {
  ok: ['200 OK', 'The page loads. Every gate let the visitor through.'],
  timeout: ['This site took too long to respond', 'The firewall dropped the request without a word. Nobody knocked back.'],
  refused: ['Connection refused', 'The door is open but nobody is at the desk. Nginx is not running.'],
  bad: ['502 Bad Gateway', 'Nginx answered, then found nobody behind it. The app is down.'],
}

export default function LiveLab({ step, onDid }: LabProps) {
  const [port, setPort] = useState(false)
  const [nginx, setNginx] = useState(false)
  const [app, setApp] = useState(true)
  const [auto, setAuto] = useState(false)
  const [res, setRes] = useState<Result | null>(null)
  const [busy, setBusy] = useState(false)
  const pip = useRef<HTMLDivElement>(null)
  const run = useRef(0)
  const healing = useRef(false)
  /** Any change to the setup makes a visit in progress out of date */
  const change = () => { run.current++; setBusy(false); setRes(null) }
  useEffect(() => () => { run.current++ }, [])

  // The restarter: whenever it is on and the app is down, bring the app back
  useEffect(() => {
    if (app || !auto) return
    const t = setTimeout(() => { setApp(true); if (healing.current) onDid('heal') }, 1800)
    return () => clearTimeout(t)
  }, [app, auto, onDid])

  // Later chapters assume the earlier gates are already fixed
  useEffect(() => {
    if (step >= 2) setPort(true)
    if (step >= 3) setNginx(true)
    if (step >= 4) setAuto(true)
    change()
  }, [step])

  const visit = async () => {
    if (busy) return
    const id = ++run.current
    setBusy(true); setRes(null)
    const el = pip.current!
    const reach = !port ? 1 : !nginx ? 2 : 3
    const r: Result = !port ? 'timeout' : !nginx ? 'refused' : !app ? 'bad' : 'ok'
    if (reduced()) { el.style.transform = `translateX(${reach * 100}%)`; await sleep(300) }
    else {
      await animate(el, { x: ['0%', `${reach * 100}%`] }, { duration: 0.35 * reach, ease: 'linear' })
      if (r === 'timeout' && id === run.current) await sleep(900)
      if (r !== 'ok' && id === run.current) await animate(el, { rotate: [0, -12, 12, -8, 0] }, { duration: 0.3 })
    }
    if (id !== run.current) return
    setRes(r); setBusy(false)
    if (r === 'ok') onDid('ok')
    if (r === 'bad') onDid('bad')
  }
  const crash = () => {
    if (!app) return
    healing.current = auto
    setApp(false); change()
  }

  return (
    <div className="lab">
      <div className="board gates">
        <div className="walker" ref={pip}><Pip mood={res && res !== 'ok' ? 'sad' : res ? 'yay' : 'ok'} /></div>
        <div className="g"><Machine k="user" lamp="var(--sky)" />Visitor</div>
        <div className="g"><Machine k="gate" off={!port} lamp="var(--yellow)" />Firewall<span className="cap">{port ? '443 open' : '443 closed'}</span></div>
        <div className="g"><Machine k="server" off={!nginx} />Nginx<span className="cap">{nginx ? 'Running' : 'Stopped'}</span></div>
        <div className="g"><Machine k="worker" off={!app} lamp="var(--pink)" />Your app<span className="cap">{app ? 'Port 3000' : auto ? 'Restarting' : 'Crashed'}</span></div>
      </div>
      <div className="screen">
        <div className="u">https://shop.example</div>
        <div className="p" aria-live="polite" style={res ? { background: res === 'ok' ? 'var(--court)' : 'var(--bad)', color: 'var(--ink)' } : undefined}>
          {res ? <><Pip mood={res === 'ok' ? 'yay' : 'sad'} /><div><b>{pages[res][0]}</b><p>{pages[res][1]}</p></div></> : <p style={{ margin: 0 }}>{busy ? 'Loading…' : 'What a visitor sees will show up here.'}</p>}
        </div>
      </div>
      <div className="lab-row">
        <button type="button" className="btn hot" onClick={visit} aria-disabled={busy || undefined}><Globe />Visit the site</button>
        <button type="button" className="btn" aria-disabled={(!app && auto) || undefined} onClick={() => { if (app) crash(); else if (!auto) { setApp(true); change() } }}>{app || auto ? <><Zap />Crash the app</> : 'Start the app by hand'}</button>
      </div>
      <div className="lab-grid">
        <Switch on={port} onChange={(v) => { setPort(v); change() }}>Open port 443</Switch>
        <Switch on={nginx} onChange={(v) => { setNginx(v); change() }}>Run Nginx</Switch>
        <Switch on={auto} onChange={(v) => { setAuto(v); if (!v) healing.current = false }}>Restart after a crash</Switch>
      </div>
    </div>
  )
}
