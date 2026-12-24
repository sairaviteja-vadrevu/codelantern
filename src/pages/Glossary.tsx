import { useEffect } from 'react'
import { useSearchParams } from 'react-router'
import { glossary } from '../data/hops'
import { Link } from '../ui/bits'

export default function Glossary() {
  const [params, set] = useSearchParams()
  const q = params.get('q') ?? ''
  useEffect(() => { document.title = 'Glossary | Ten Hops' }, [])
  const s = q.trim().toLowerCase()
  const list = glossary.filter((t) => !s || t.term.toLowerCase().includes(s) || t.what.toLowerCase().includes(s))
    .sort((a, b) => Number(b.term.toLowerCase().startsWith(s)) - Number(a.term.toLowerCase().startsWith(s)))
  return (
    <main id="main" className="c-lilac">
      <div className="wrap page-head">
        <h1>In plain words</h1>
        <p>Every term from the ten hops. One sentence for what it is, one for what it is like.</p>
      </div>
      <section className="band sheeted" style={{ paddingTop: 'clamp(28px, 4vw, 48px)' }} aria-label="Terms">
        <div className="wrap">
          <div className="gloss-tools">
            <input className="field" type="search" value={q} aria-label="Filter terms" placeholder="Filter, for example “key”" onChange={(e) => set(e.target.value ? { q: e.target.value } : {}, { replace: true, preventScrollReset: true })} />
            <p className="cap" aria-live="polite">{list.length === glossary.length ? `${list.length} terms` : `${list.length} of ${glossary.length} terms`}</p>
          </div>
          {list.length ? (
            <dl className="terms">
              {list.map((t) => <div key={t.term}><dt>{t.term}</dt><dd>{t.what}</dd><dd>{t.like}</dd><dd style={{ fontStyle: 'normal' }}><Link className="from" to={`/hop/${t.hop.slug}`} viewTransition>Hop {t.hop.n}, {t.hop.name}</Link></dd></div>)}
            </dl>
          ) : <div style={{ display: 'grid', gap: 16, justifyItems: 'start' }}><p>No term matches “{q}”.</p><button type="button" className="btn hot" onClick={() => set({}, { replace: true })}>Show every term</button></div>}
        </div>
      </section>
    </main>
  )
}
