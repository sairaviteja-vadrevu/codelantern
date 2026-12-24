import { useEffect, useState } from 'react'
import type { Pattern } from '../data/patterns'
import { Diagram } from './Diagram'
import { Seg } from './bits'

/** A real problem, moving, with and without the fix */
export function Trouble({ list, show }: { list: Pattern[]; show: string | null }) {
  const find = (slug: string | null) => list.find((x) => x.slug === slug)
  const [slug, setSlug] = useState((find(show) ?? list[0]).slug)
  const [fixed, setFixed] = useState(false)
  useEffect(() => { if (list.some((x) => x.slug === show)) { setSlug(show!); setFixed(false) } }, [show, list])
  const p = find(slug)!
  // Both scenes share one frame, so switching on the fix never shifts the page
  const ys = [...p.without.nodes, ...p.with.nodes].map((n) => n.y)
  const span: [number, number] = [Math.min(105, Math.min(...ys) - 58), Math.max(225, Math.max(...ys) + 66)]
  const scene = fixed ? p.with : p.without
  return (
    <div className="trouble">
      {list.length > 1 && <Seg label="Problem" value={slug} onChange={(v) => { setSlug(v); setFixed(false) }} options={list.map((x) => [x.slug, x.symptom])} />}
      <div className="case sheet">
        <div className="case-head">
          <div><h3>{p.symptom}</h3><p>The fix: {p.name.toLowerCase().replace('cdn', 'a CDN').replace('websocket', 'a WebSocket')}</p></div>
          <Seg label="Show the system" value={fixed ? 'on' : 'off'} onChange={(v) => setFixed(v === 'on')} options={[['off', 'The problem'], ['on', 'With the fix']]} />
        </div>
        <figure>
          <Diagram span={span} key={`${p.slug}${fixed}`} title={`${p.name}${fixed ? ', fixed' : ', the problem'}`} scene={scene} />
          <figcaption aria-live="polite">{scene.caption}</figcaption>
        </figure>
        <div className="case-body">
          <div><h4>How it helps</h4><p>{p.fix}</p></div>
          <div><h4>What it costs you</h4><p>{p.price}</p></div>
          <p className="case-foot"><span><strong>Seen in:</strong> {p.seen}</span></p>
        </div>
      </div>
    </div>
  )
}
