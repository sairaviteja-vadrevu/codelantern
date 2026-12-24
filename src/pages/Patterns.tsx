import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { patterns } from '../data/patterns'
import { bySlug } from '../data/hops'
import { Diagram } from '../ui/Diagram'
import { Link, Seg } from '../ui/bits'
import NotFound from './NotFound'

export default function Patterns() {
  const { slug } = useParams()
  const p = slug ? patterns.find((x) => x.slug === slug) : patterns[0]
  const [fixed, setFixed] = useState(false)
  const box = useRef<HTMLElement>(null)
  useEffect(() => {
    setFixed(false)
    document.title = `${slug && p ? p.name : 'Pattern finder'} | Ten Hops`
    if (slug && innerWidth <= 860) box.current?.scrollIntoView({ block: 'start' })
  }, [slug, p])
  if (!p) return <NotFound />
  const hop = bySlug(p.hop)!
  // Both scenes share one frame, so switching on the fix never shifts the page
  const ys = [...p.without.nodes, ...p.with.nodes].map((n) => n.y)
  const span: [number, number] = [Math.min(105, Math.min(...ys) - 58), Math.max(225, Math.max(...ys) + 66)]
  return (
    <main id="main" className="c-orange">
      <div className="wrap page-head">
        <h1>What’s going wrong?</h1>
        <p>Nobody starts with “I need a circuit breaker”. They start with a problem. Pick yours, watch it happen, then switch on the fix.</p>
      </div>
      <div className="wrap pat" style={{ paddingBottom: 'clamp(48px, 7vw, 104px)' }}>
        <nav className="symptoms" aria-label="Symptoms"><ul>
          {patterns.map((x) => <li key={x.slug}><Link to={`/patterns/${x.slug}`} replace preventScrollReset aria-current={x === p ? 'page' : undefined}>{x.symptom}</Link></li>)}
        </ul></nav>
        <article className="case sheet" ref={box}>
          <div className="case-head">
            <h2>{p.name}</h2>
            <Seg label="Show the system" value={fixed ? 'on' : 'off'} onChange={(v) => setFixed(v === 'on')} options={[['off', 'The problem'], ['on', 'With the fix']]} />
          </div>
          <figure>
            <Diagram span={span} key={`${p.slug}${fixed}`} title={`${p.name}${fixed ? ', fixed' : ', the problem'}`} scene={fixed ? p.with : p.without} />
            <figcaption aria-live="polite">{(fixed ? p.with : p.without).caption}</figcaption>
          </figure>
          <div className="case-body">
            <div><h3>How it helps</h3><p>{p.fix}</p></div>
            <div><h3>What it costs you</h3><p>{p.price}</p></div>
            <div className="case-foot"><p><strong>Seen in:</strong> {p.seen}</p><Link className={`btn hot c-${hop.color}`} to={`/hop/${hop.slug}`} viewTransition>Learn it in hop {hop.n}<ArrowRight /></Link></div>
          </div>
        </article>
      </div>
    </main>
  )
}
