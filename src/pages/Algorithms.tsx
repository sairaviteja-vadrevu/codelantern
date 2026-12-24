import { useEffect, useState } from 'react'
import { ArrowRight } from 'lucide-react'
import { algos } from '../data/algorithms'
import { useProgress } from '../store'
import { Link, Slide } from '../ui/bits'

const fmt = (n: number) => Math.round(n).toLocaleString('en-GB')
const steps = [10, 100, 1000, 10_000, 100_000, 1_000_000]
/** A computer doing 100 million simple steps a second */
const time = (n: number) => {
  const s = n / 1e8
  return s < 0.01 ? 'at once' : s < 1 ? 'a blink' : s < 90 ? `${fmt(s)} ${Math.round(s) === 1 ? 'second' : 'seconds'}` : s < 5400 ? `${fmt(s / 60)} minutes` : `${fmt(s / 3600)} hours`
}

function Speed() {
  const [i, setI] = useState(2)
  const n = steps[i]
  const rows = [
    { name: 'Throw away half each time', big: 'O(log n)', n: Math.ceil(Math.log2(n)) },
    { name: 'Walk through once', big: 'O(n)', n },
    { name: 'Compare every pair', big: 'O(n²)', n: (n * (n - 1)) / 2 },
  ]
  return (
    <div className="sheet speed">
      <Slide label="Items in the list" value={i} min={0} max={steps.length - 1} show={fmt(n)} onChange={setI} />
      <dl>{rows.map((r) => <div key={r.big}><dt>{r.name} <code>{r.big}</code></dt><dd><b>{fmt(r.n)}</b> steps, {time(r.n)}</dd></div>)}</dl>
    </div>
  )
}

export default function Algorithms() {
  const p = useProgress()
  useEffect(() => { document.title = 'Algorithms | Codelantern' }, [])
  return (
    <main id="main">
      <div className="wrap page-head">
        <h1>Algorithms, one move at a time</h1>
        <p>Most coding questions are a few ideas in different clothes. Learn the idea, watch it move, then solve a problem you have not seen before.</p>
      </div>
      <div className="wrap algo-list">
        {algos.map((a) => {
          const done = a.problems.filter((x) => p.did.includes(`${a.slug}/${x.fn}`)).length
          return (
            <Link key={a.slug} to={`/algorithms/${a.slug}`} viewTransition className={`tile c-${a.color}`}>
              <h2>{a.name}</h2>
              <p>{a.line}</p>
              <h3>Think of it when</h3>
              <ul className="notes">{a.signs.map((s) => <li key={s}>{s}</li>)}</ul>
              <span className="foot-row"><b>{done ? `${done} of ${a.problems.length} problems solved` : `${a.problems.length} problems`}</b><ArrowRight aria-hidden /></span>
            </Link>
          )
        })}
      </div>
      <section className="band flood paint c-lilac" aria-labelledby="speed">
        <div className="wrap">
          <div className="band-head"><h2 id="speed">Why bother?</h2><p>With ten items, any way will do. Move the slider and watch what happens to the last one. The short names, such as O(n), are how people write it in interviews.</p></div>
          <Speed />
        </div>
      </section>
    </main>
  )
}
