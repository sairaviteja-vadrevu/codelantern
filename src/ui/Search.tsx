import { useEffect, useMemo, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { glossary, hops } from '../data/hops'
import { extras } from '../data/build'
import { stories } from '../data/stories'
import { algos } from '../data/algorithms'
import { fixes } from '../data/fixes'
import { asks } from '../data/queries'
import { projects } from '../data/projects'
import { patterns } from '../data/patterns'
import { Link, useGo } from './bits'

type Hit = { to: string; title: string; kind: string; text: string }
const index: Hit[] = [
  ...stories.map((s) => ({ to: `/story/${s.slug}`, title: s.topic, kind: 'Story', text: s.title + '. ' + s.ask + ' ' + s.words.map((w) => w.word).join(', ') })),
  ...projects.flatMap((p) => [
    { to: `/project/${p.slug}`, title: p.build, kind: 'Project', text: `${p.line} ${p.tools}.` },
    ...p.steps.map((s, i) => ({ to: `/project/${s.slug}`, title: s.name, kind: `${p.name}, step ${i + 1}`, text: s.why.join(' ').replace(/[*`]/g, '') })),
  ]),
  { to: '/path', title: 'My path', kind: 'Path', text: 'The backend path. What to do next: one order through topics, SQL, coding problems, the project and interview questions.' },
  { to: '/install', title: 'Install the app', kind: 'App', text: 'Its own icon and window on your phone or computer. Lessons, Python and SQL without a connection.' },
  { to: '/me', title: 'My skills', kind: 'Practice', text: 'The skills check: what you already know, what to learn next, and how to tell your work as interview stories.' },
  ...stories.flatMap((s) => extras[s.slug] ? [
    ...extras[s.slug]!.examples.map((e) => ({ to: `/story/${s.slug}#examples`, title: `${s.topic} in code: ${e.tab}`, kind: 'Code', text: `${e.title}. ${[...e.packages, ...(e.py?.packages ? ['Python', ...e.py.packages] : [])].join(', ')}` })),
    ...extras[s.slug]!.interview.map((x) => ({ to: `/interview?topic=${s.slug}`, title: x.q, kind: 'Interview', text: x.answer.join(' ').replace(/[*`]/g, '') })),
  ] : []),
  ...Object.entries(asks).flatMap(([slug, a]) => a.list.map((x) => ({ to: `/story/${slug}#${x.id}`, title: x.title, kind: 'Problem', text: x.story[0].replace(/[*`]/g, '') }))),
  ...Object.entries(fixes).flatMap(([slug, list]) => list.map((x) => ({ to: `/story/${slug}#${x.fn}`, title: x.title, kind: 'Problem', text: x.story.join(' ').replace(/[*`]/g, '') }))),
  ...algos.flatMap((a) => [
    { to: `/algorithms/${a.slug}`, title: a.name, kind: 'Algorithm', text: a.line },
    ...a.problems.map((x) => ({ to: `/algorithms/${a.slug}#${x.fn}`, title: x.title, kind: 'Problem', text: x.story[0].replace(/[*`]/g, '') })),
    ...a.interview.map((x) => ({ to: `/algorithms/${a.slug}#interview`, title: x.q, kind: 'Interview', text: x.answer.join(' ').replace(/[*`]/g, '') })),
  ]),
  ...patterns.map((p) => ({ to: `/story/${p.topic}?problem=${p.slug}#problem`, title: p.name, kind: 'Problem solved', text: `${p.symptom}. ${p.fix}` })),
  ...glossary.map((t) => ({ to: `/story/${t.hop.slug}#words`, title: t.term, kind: 'Word', text: t.what })),
  ...hops.flatMap((h) => h.steps.map((s, i) => ({ to: `/story/${h.slug}?step=${i + 1}#play`, title: s.title, kind: `${h.name}, step ${i + 1}`, text: s.body.join(' ').replace(/[*`]/g, '') }))),
]

export function find(q: string) {
  const s = q.trim().toLowerCase()
  if (!s) return index.slice(0, 8)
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
        <input autoFocus value={q} placeholder="Try “firewall” or “502”" aria-label="Search topics, words, code and questions"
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
        {!hits.length && <p className="none">Nothing matches “{q}”. Try a shorter word.</p>}
      </div>
    </dialog>
  )
}
