import { useEffect, useState } from 'react'
import { Pip } from '../ui/art'
import { Seg, Slide } from '../ui/bits'
import type { LabProps } from './types'

const apps = {
  blog: { name: 'blog', cpu: 0.5, ram: 0.6, disk: 8 },
  shop: { name: 'shop', cpu: 1.6, ram: 3.2, disk: 30 },
  game: { name: 'game server', cpu: 3.2, ram: 6.5, disk: 40 },
}
type App = keyof typeof apps
const cpus = [1, 2, 4, 8], rams = [1, 2, 4, 8, 16], disks = [20, 40, 80, 160]

export default function VpsLab({ step, onDid }: LabProps) {
  const [app, setApp] = useState<App>('shop')
  const [c, setC] = useState(0)
  const [r, setR] = useState(1)
  const [d, setD] = useState(1)
  const a = apps[app]
  const use = [a.cpu / cpus[c], a.ram / rams[r], a.disk / disks[d]]
  const smallest = cpus.findIndex((x) => a.cpu / x <= 0.85) === c && rams.findIndex((x) => a.ram / x <= 0.85) === r && disks.findIndex((x) => a.disk / x <= 0.85) === d

  const v: [string, string, 'good' | 'bad' | ''] =
    use[1] > 1 ? ['Killed: out of memory.', `The ${a.name} needs ${a.ram} GB and there are only ${rams[r]}. Linux ends the app to save the machine.`, 'bad']
    : use[2] > 1 ? ['Disk full.', 'Nothing new can be saved. Uploads fail and logs stop.', 'bad']
    : use[0] > 1 ? ['Crawling.', 'The CPU is flat out, so every request waits its turn.', 'bad']
    : Math.max(...use) > 0.85 ? ['Just about.', 'It runs, with no room for a busy day.', '']
    : smallest ? ['Comfortable.', 'The smallest size that leaves breathing room. Good choice.', 'good']
    : ['Comfortable, and too big.', 'It runs well, but you are paying for parts that sit idle.', '']

  useEffect(() => {
    if (app === 'game' && use[1] > 1) onDid('oom')
    if (app === 'shop' && smallest) onDid('fit')
  })

  const me = cpus[c]
  return (
    <div className="lab">
      <div>
        <p className="cap" style={{ marginBottom: 6 }}>One physical machine, 32 cores. {step === 1 ? 'Each colour is a different customer.' : 'Yours are the raised ones.'}</p>
        <div className="board rack" role="img" aria-label={`A 32 core machine. You rent ${me}.`}>
          {Array.from({ length: 32 }, (_, i) => <i key={i} className={i < me ? 'me' : i < 12 ? 'n1' : i < 20 ? 'n2' : i < 28 ? 'n3' : ''} />)}
        </div>
      </div>
      <div className="lab-row">
        <span className="cap">What will you run?</span>
        <Seg label="App" value={app} onChange={setApp} options={[['blog', 'A blog'], ['shop', 'A shop'], ['game', 'A game server']]} />
      </div>
      <div className="lab-grid">
        <Slide label="CPU" min={0} max={3} value={c} show={`${cpus[c]} ${cpus[c] === 1 ? 'core' : 'cores'}`} onChange={setC} />
        <Slide label="RAM" min={0} max={4} value={r} show={`${rams[r]} GB`} onChange={setR} />
        <Slide label="Disk" min={0} max={3} value={d} show={`${disks[d]} GB`} onChange={setD} />
      </div>
      <div className="meters">
        {['CPU', 'RAM', 'Disk'].map((n, i) => (
          <div className="m" key={n}><span>{n} used</span><div className="bar"><i style={{ transform: `scaleX(${Math.min(1, use[i])})`, background: use[i] > 1 ? 'var(--bad)' : use[i] > 0.85 ? 'var(--yellow)' : undefined }} /></div><output>{use[i] > 1 ? 'Over' : `${Math.round(use[i] * 100)}%`}</output></div>
        ))}
      </div>
      <p className={`verdict ${v[2]}`} aria-live="polite"><Pip mood={v[2] === 'bad' ? 'sad' : v[2] === 'good' ? 'yay' : 'ok'} /><span><b>{v[0]}</b> {v[1]}</span></p>
    </div>
  )
}
