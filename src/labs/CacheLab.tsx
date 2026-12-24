import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { BookOpen, Coffee, Lamp, Shirt, type LucideIcon } from 'lucide-react'
import { Machine } from '../ui/art'
import { Bar, Beats, Choose, Go, One, Row, Say } from './kit'
import type { LabProps } from './types'

const icons: Record<string, LucideIcon> = { Mug: Coffee, Lamp, Shirt, Book: BookOpen }
function Shelf({ items, price = 12, old }: { items: string[]; price?: number; old?: boolean }) {
  return (
    <div className="board shelf">
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((id) => {
          const Icon = icons[id]
          return <motion.div key={id} layout className="ware" initial={{ y: -60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 90, opacity: 0, rotate: 14 }} transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}><Icon strokeWidth={2.4} />{id}{id === 'Mug' && items.length === 1 && <span className={`cap ${old ? 'old' : ''}`}>Price {price}</span>}</motion.div>
        })}
        {Array.from({ length: 3 - items.length }, (_, i) => <div key={`h${i}`} className="hole">Free</div>)}
      </AnimatePresence>
    </div>
  )
}

function Again({ done }: { done: () => void }) {
  const [n, setN] = useState(0)
  return (
    <div className="lab">
      <Row><One pic={<Coffee size={52} />} name="Mug" note="Same question every time" /><One pic={<Machine k="db" lamp="var(--orange)" />} name="Database" note={`Asked ${n} ${n === 1 ? 'time' : 'times'}`} bad={n > 2} /></Row>
      <Say mood={n > 2 ? 'bad' : ''} b={n ? '80 ms.' : undefined}>{n > 2 ? 'The same work again, for the same answer. What a waste!' : n ? 'The database found the mug.' : 'Nothing remembers the answer yet.'}</Say>
      <div className="lab-row"><Go onClick={() => { setN(n + 1); if (n === 2) done() }}>Ask for the mug</Go></div>
    </div>
  )
}

export default function CacheLab({ step, done }: LabProps) {
  if (step === 0) return <Again done={done} />
  if (step === 1) return (
    <Beats done={done} start="The shelf is empty." beats={[
      ['Ask for the mug', 'Miss: 80 ms.', 'It came from the database. A copy stays on the shelf.'],
      ['Ask for it again', 'Hit: 1 ms.', 'It was right here.', 'good'],
    ]}>{(n) => <Shelf items={n ? ['Mug'] : []} />}</Beats>
  )
  if (step === 2) return (
    <Beats done={done} start="The shelf is full. Nobody has asked for the mug in a long time." beats={[['Ask for a book', 'The mug fell off.', 'It had waited the longest, so it made room.', 'good']]}>
      {(n) => <Shelf items={n ? ['Book', 'Shirt', 'Lamp'] : ['Shirt', 'Lamp', 'Mug']} />}
    </Beats>
  )
  if (step === 3) return (
    <Beats done={done} start="The mug costs 12, and the shelf says so too." beats={[
      ['Raise the price to 17', 'The database knows.', 'Does the shelf?'],
      ['Ask for the mug', 'Quick, and wrong.', 'The shelf still says 12.', 'bad'],
      ['Throw the old copy away', 'The shelf is empty.', 'So the next question must go to the database.'],
      ['Ask for the mug again', '17. Correct.', 'And the new copy is on the shelf.', 'good'],
    ]}>{(n) => <Shelf items={n === 3 ? [] : ['Mug']} price={n === 4 ? 17 : 12} old={n === 1 || n === 2} />}</Beats>
  )
  return (
    <Choose all done={done} start="A visitor in Sydney wants a picture. Your server is in Paris." options={[
      ['Get it from Paris', 'About 280 ms.', 'It has to come from the other side of the world.', 'bad'],
      ['Get it from a shelf in Sydney', 'About 10 ms.', 'The CDN had a copy around the corner. Paris did not have to do anything.', 'good'],
    ]}>
      {(_, tried) => <div className="meters">{[['Paris', 280], ['Sydney', 10]].map(([n, v], i) => <Bar key={n} name={`${n}`} v={tried.includes(i) ? Number(v) / 280 : 0} bad={!i} show={tried.includes(i) ? `${v} ms` : '?'} />)}</div>}
    </Choose>
  )
}
