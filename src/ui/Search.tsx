import { useEffect, useMemo, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { glossary, hops } from '../data/hops'
import { extras } from '../data/build'
import { stories } from '../data/stories'
import { algos } from '../data/algorithms'
import { project } from '../data/project'
import { patterns } from '../data/patterns'
import { Link, useGo } from './bits'

type Hit = { to: string; title: string; kind: string; text: string }
const index: Hit[] = [
  ...stories.map((s) => ({ to: `/story/${s.slug}`, title: s.topic, kind: 'Story', text: s.title + '. ' + s.ask + ' ' + s.words.map((w) => w.word).join(', ') })),
  { to: '/project', title: 'Build a link shortener in Python', kind: 'Project', text: 'One real app, from an empty folder to your own server. FastAPI, PostgreSQL, Redis, Docker.' },
  ...project.map((s, i) => ({ to: `/project/${s.slug}`, title: s.name, kind: `Project, step ${i + 1}`, text: s.why.join(' ').replace(/[*`]/g, '') })),
  { to: '/me', title: 'My skills', kind: 'Practice', text: 'The skills check: what you already know, what to learn next, and how to tell your work as interview stories.' },
  ...hops.map((h) => ({ to: `/hop/${h.slug}`, title: `${h.name}: ${h.title}`, kind: `Hop ${h.n}`, text: h.line })),
  ...hops.flatMap((h) => extras[h.slug] ? [
    ...extras[h.slug]!.examples.map((e) => ({ to: `/hop/${h.slug}#code`, title: `${h.name} in code: ${e.tab}`, kind: 'Code', text: `${e.title}. ${[...e.packages, ...(e.py?.packages ? ['Python', ...e.py.packages] : [])].join(', ')}` })),
    ...extras[h.slug]!.interview.map((x) => ({ to: `/hop/${h.slug}#interview`, title: x.q, kind: 'Interview', text: x.answer.join(' ').replace(/[*`]/g, '') })),
  ] : []),
  ...stories.flatMap((s) => !s.deep && extras[s.slug] ? [
    ...extras[s.slug]!.examples.map((e) => ({ to: `/story/${s.slug}#real`, title: `${s.topic} in code: ${e.tab}`, kind: 'Code', text: `${e.title}. ${[...e.packages, ...(e.py?.packages ? ['Python', ...e.py.packages] : [])].join(', ')}` })),
    ...extras[s.slug]!.interview.map((x) => ({ to: `/interview?topic=${s.slug}`, title: x.q, kind: 'Interview', text: x.answer.join(' ').replace(/[*`]/g, '') })),
  ] : []),
  ...algos.flatMap((a) => [
    { to: `/algorithms/${a.slug}`, title: a.name, kind: 'Algorithm', text: a.line },
    ...a.problems.map((x) => ({ to: `/algorithms/${a.slug}#${x.fn}`, title: x.title, kind: 'Problem', text: x.story[0].replace(/[*`]/g, '') })),
    ...a.interview.map((x) => ({ to: `/algorithms/${a.slug}#interview`, title: x.q, kind: 'Interview', text: x.answer.join(' ').replace(/[*`]/g, '') })),
  ]),
  ...patterns.map((p) => ({ to: `/patterns/${p.slug}`, title: p.name, kind: 'Pattern', text: `${p.symptom}. ${p.fix}` })),
  ...glossary.map((t) => ({ to: `/glossary?q=${encodeURIComponent(t.term)}`, title: t.term, kind: 'Term', text: t.what })),
  ...hops.flatMap((h) => h.steps.map((s, i) => ({ to: `/hop/${h.slug}?step=${i + 1}`, title: s.title, kind: `${h.name}, step ${i + 1}`, text: s.body.join(' ').replace(/[*`]/g, '') }))),
]

export function find(q: string) {
  const s = q.trim().toLowerCase()
  if (!s) return index.slice(0, hops.length)
  return index
    .map((h) => {
      const t = h.title.toLowerCase()
      const score = t === s ? 5 : t.startsWith(s) ? 4 : t.split(/\W+/).some((w) => w.startsWith(s)) ? 3 : t.includes(s) ? 2 : h.text.toLowerCase().includes(s) ? 1 : 0
      return { h, score }
    })
    .filter((x) => x.score).sort((a, b) => b.score - a.score).slice(0, 24).map((x) => x.h)
}

export function Search({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const go = useGo()
  const hits = useMemo(() => find(q), [q])

  useEffect(() => {
    const d = ref.current!
    if (open && !d.open) { setQ(''); setI(0); d.showModal() } else if (!open && d.open) d.close()
  }, [open])
  useEffect(() => { ref.current?.querySelector('.on')?.scrollIntoView({ block: 'nearest' }) }, [i])

  return (
    <dialog ref={ref} className="search" aria-label="Search" onClose={onClose} onClick={(e) => e.target === ref.current && onClose()}>
      <div className="search-top">
        <input autoFocus value={q} placeholder="Try “firewall” or “502”" aria-label="Search lessons, terms and patterns"
          role="combobox" aria-expanded={hits.length > 0} aria-controls="hits" aria-autocomplete="list" aria-activedescendant={hits[i] ? `hit-${i}` : undefined}
          onChange={(e) => { setQ(e.target.value); setI(0) }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setI(Math.min(hits.length - 1, i + 1)) }
            if (e.key === 'ArrowUp') { e.preventDefault(); setI(Math.max(0, i - 1)) }
            if (e.key === 'Enter' && hits[i]) { onClose(); go(hits[i].to) }
          }} />
        <button type="button" aria-label="Close search" onClick={onClose}><X strokeWidth={3} /></button>
      </div>
      <p className="sr" role="status">{hits.length} {hits.length === 1 ? 'result' : 'results'}</p>
      <div className="hits">
        <div id="hits" role="listbox" aria-label="Results" style={{ display: 'contents' }}>
        {hits.map((h, n) => (
          <Link key={h.to + h.title} id={`hit-${n}`} role="option" aria-selected={n === i} tabIndex={-1} to={h.to} viewTransition className={n === i ? 'on' : ''} onClick={onClose} onPointerMove={() => n !== i && setI(n)}>
            <b>{h.title}</b><span>{h.kind}</span><p>{h.text}</p>
          </Link>
        ))}
        </div>
        {!hits.length && <p className="none">Nothing matches “{q}”. Try a shorter word, or browse the glossary.</p>}
      </div>
    </dialog>
  )
}
