import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AlarmClock, BookOpen, Coffee, Lamp, Shirt, type LucideIcon } from 'lucide-react'
import { Pip } from '../ui/art'
import { Switch } from '../ui/bits'
import type { LabProps } from './types'

const items: [string, LucideIcon, number][] = [['Mug', Coffee, 12], ['Lamp', Lamp, 30], ['Shirt', Shirt, 18], ['Book', BookOpen, 9], ['Clock', AlarmClock, 24]]
type Copy = { id: string; price: number; at: number }
const LIFE = 8000

export default function CacheLab({ step, onDid }: LabProps) {
  const [prices, setPrices] = useState<Record<string, number>>(Object.fromEntries(items.map(([n, , p]) => [n, p])))
  const [shelf, setShelf] = useState<Copy[]>([])
  const [ttl, setTtl] = useState(false)
  const [purge, setPurge] = useState(false)
  const [n, setN] = useState({ hit: 0, all: 0, ms: 0 })
  const [msg, setMsg] = useState<[string, string, 'good' | 'bad' | '']>(['The shelf is empty.', 'Order something.', ''])
  const latest = useRef('Mug')

  useEffect(() => {
    if (!ttl) return
    const t = setInterval(() => setShelf((s) => (s.some((c) => Date.now() - c.at > LIFE) ? s.filter((c) => Date.now() - c.at <= LIFE) : s)), 300)
    return () => clearInterval(t)
  }, [ttl])

  const order = (id: string) => {
    latest.current = id
    const copy = shelf.find((c) => c.id === id)
    if (copy) {
      setShelf([copy, ...shelf.filter((c) => c.id !== id)])
      setN((x) => ({ hit: x.hit + 1, all: x.all + 1, ms: 1 }))
      onDid('hit')
      if (copy.price !== prices[id]) { onDid('stale'); setMsg(['Quick, and wrong.', `The shelf says ${copy.price}. The real price is ${prices[id]}.`, 'bad']) }
      else setMsg(['Hit.', `${id} was on the shelf. 1 ms.`, 'good'])
      return
    }
    const out = shelf.length === 3 ? shelf[2].id : null
    setShelf([{ id, price: prices[id], at: Date.now() }, ...shelf.slice(0, 2)])
    setN((x) => ({ hit: x.hit, all: x.all + 1, ms: 80 }))
    if (out) onDid('evict')
    setMsg(['Miss.', `Fetched ${id.toLowerCase()} from the database: 80 ms.${out ? ` ${out} had waited longest, so it made room.` : ' A copy stays on the shelf.'}`, ''])
  }
  const raise = () => {
    const id = shelf[0]?.id ?? latest.current
    setPrices((p) => ({ ...p, [id]: p[id] + 5 }))
    if (purge) setShelf((s) => s.filter((c) => c.id !== id))
    setMsg([`${id} now costs ${prices[id] + 5}.`, purge ? 'Its old copy was cleared, so the next order fetches the new price.' : 'The database knows. Does the shelf? Order it again.', ''])
  }

  return (
    <div className="lab">
      <div>
        <p className="cap" style={{ marginBottom: 6 }}>{step === 4 ? 'The branch near your visitor. Room for three.' : 'The cache. Most recently used on the left, room for three.'}</p>
        <div className="board shelf">
          <AnimatePresence mode="popLayout" initial={false}>
            {shelf.map((c) => {
              const Icon = items.find((i) => i[0] === c.id)![1]
              return (
                <motion.div key={c.id} layout className="ware" initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 90, opacity: 0, rotate: 14 }} transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}>
                  <Icon strokeWidth={2.4} />{c.id}<span className={`cap ${c.price !== prices[c.id] ? 'old' : ''}`}>{c.price !== prices[c.id] ? `Says ${c.price}, is ${prices[c.id]}` : `Price ${c.price}`}</span>
                </motion.div>
              )
            })}
            {Array.from({ length: 3 - shelf.length }, (_, i) => <div key={`h${i}`} className="hole">Free</div>)}
          </AnimatePresence>
        </div>
      </div>
      <div>
        <p className="cap" style={{ marginBottom: 6 }}>Order something</p>
        <div className="order">{items.map(([id, Icon]) => <button key={id} type="button" onClick={() => order(id)}><Icon strokeWidth={2.4} aria-hidden />{id}</button>)}</div>
      </div>
      <div className="nums">
        <div><span className="cap">Last order</span><div className="big">{n.all ? `${n.ms} ms` : '0 ms'}</div></div>
        <div><span className="cap">Hit rate</span><div className="big">{n.all ? Math.round((n.hit / n.all) * 100) : 0}%</div></div>
        <div><span className="cap">Database trips</span><div className="big">{n.all - n.hit}</div></div>
      </div>
      <p className={`verdict ${msg[2]}`} aria-live="polite"><Pip mood={msg[2] === 'bad' ? 'sad' : msg[2] === 'good' ? 'yay' : 'ok'} /><span><b>{msg[0]}</b> {msg[1]}</span></p>
      <div className="lab-row">
        <button type="button" className="btn" onClick={raise}>Raise a price</button>
        <Switch on={ttl} onChange={(v) => { setTtl(v); setShelf((s) => s.map((c) => ({ ...c, at: Date.now() }))) }}>Expire after 8 seconds</Switch>
        <Switch on={purge} onChange={setPurge}>Clear a copy when its price changes</Switch>
      </div>
    </div>
  )
}
