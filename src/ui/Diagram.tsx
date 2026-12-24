import { useEffect, useRef, useState } from 'react'
import type { Kind, Scene } from '../data/patterns'
import { Machine } from './art'
import { reduced } from './bits'

const fills: Record<Kind, string> = { user: 'var(--sky)', server: 'var(--lilac)', db: 'var(--orange)', cache: 'var(--lime)', queue: 'var(--pink)', gate: 'var(--yellow)', cdn: 'var(--lime)', worker: 'var(--sky)' }

/** Draws a scene and keeps its packets moving. Failed packets stop short at a cross. */
export function Diagram({ scene, title, span }: { scene: Scene; title: string; span: [number, number] }) {
  const still = reduced()
  const box = useRef<SVGSVGElement>(null)
  const [narrow, setNarrow] = useState(() => innerWidth < 560)
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setNarrow(e.contentRect.width < 520))
    ro.observe(box.current!)
    return () => ro.disconnect()
  }, [])
  // On a phone the machines move closer together so labels stay readable
  const nodes = narrow ? scene.nodes.map((n) => ({ ...n, x: 50 + ((n.x - 80) / 480) * 300 })) : scene.nodes
  const at = Object.fromEntries(nodes.map((n) => [n.id, n]))
  return (
    <svg ref={box} viewBox={`0 ${span[0]} ${narrow ? 400 : 640} ${span[1] - span[0]}`} role="img" aria-label={`${title}. ${scene.caption}`} style={{ width: '100%', height: 'auto' }}>
      {scene.ring && <ellipse cx={narrow ? 200 : 320} cy="157" rx={narrow ? 125 : 200} ry="113" fill="none" stroke="var(--line)" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />}
      {scene.flows.map((f, i) => {
        const a = at[f.from], b = at[f.to]
        const len = Math.hypot(b.x - a.x, b.y - a.y)
        const ux = (b.x - a.x) / len, uy = (b.y - a.y) / len
        const x1 = a.x + ux * 46, y1 = a.y + uy * 40, x2 = b.x - ux * 50, y2 = b.y - uy * 44
        const off = f.back ? 14 : 0
        const d = `M${x1 - uy * off} ${y1 + ux * off}L${x2 - uy * off} ${y2 + ux * off}`
        const dur = f.dur ?? 1.8
        const mx = x1 + (x2 - x1) * 0.62 - uy * off, my = y1 + (y2 - y1) * 0.62 + ux * off
        const id = `${title.replace(/\W/g, '')}-${i}`
        return (
          <g key={id}>
            <path id={id} d={d} fill="none" stroke="var(--line)" strokeWidth="3" strokeDasharray={f.back ? '2 8' : undefined} strokeLinecap="round" />
            {f.fail && <path d={`M${mx - 9} ${my - 9}l18 18M${mx + 9} ${my - 9}l-18 18`} stroke="var(--bad)" strokeWidth="6" strokeLinecap="square" />}
            {!still && (
              <rect x="-8" y="-6.5" width="16" height="13" rx="3" fill={f.fail ? 'var(--bad)' : f.back ? 'var(--court)' : 'var(--yellow)'} stroke="var(--line)" strokeWidth="3">
                <animateMotion dur={`${dur}s`} begin={`${f.delay ?? 0}s`} repeatCount="indefinite" calcMode="linear" keyTimes="0;1" keyPoints={f.fail ? '0;0.62' : '0;1'}>
                  <mpath href={`#${id}`} />
                </animateMotion>
              </rect>
            )}
          </g>
        )
      })}
      {nodes.map((n) => (
        <g key={n.id} transform={`translate(${n.x - 32} ${n.y - 38})`}>
          <Machine k={n.k} width={64} height={64} off={n.state === 'off'} lamp={n.state === 'bad' ? 'var(--bad)' : fills[n.k]} />
          <text x="32" y="82" textAnchor="middle" style={{ font: '600 16px var(--sans)', fill: 'var(--text)', paintOrder: 'stroke', stroke: 'var(--sunk)', strokeWidth: 6 }}>{n.label}</text>
        </g>
      ))}
    </svg>
  )
}
