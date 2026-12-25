import { useEffect, useRef } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { allStops, count, idOf, known, path, state, type Stop } from '../data/path'
import { level } from '../data/skills'
import { storyBySlug } from '../data/stories'
import { skip, startPath, unskip, useProgress } from '../store'
import { Link, Rich } from '../ui/bits'
import { card, useKnow } from '../ui/OnPath'
import '../ui/path.css'

export default function PathPage() {
  const p = useProgress()
  const know = useKnow()
  const at = (s: Stop) => state(s, know)
  const next = allStops.find((s) => at(s) === 'open')
  const c = next && card(next, p.did), [have, of] = next ? count(next, know) : [0, 0]
  const past = allStops.filter((s) => at(s) !== 'open').length
  const easy = known(know, (slug) => level(p.can, slug) === 'strong')
  const box = useRef<HTMLHeadingElement>(null), passed = useRef(false)
  // The button that was pressed is gone, so the focus moves to the new next thing
  const pass = (ids: string[]) => { passed.current = true; skip(ids) }
  useEffect(() => { if (passed.current) { passed.current = false; box.current?.focus() } }, [past])
  useEffect(() => { document.title = 'My path | Codelantern' }, [])
  return (
    <main id="main" className="wrap way">
      <header>
        <h1>My path to backend</h1>
        <p>One clear order, from your first API to your first interview. Give it 8 to 10 hours a week and about a year. The last two parts, about AI, come on top.</p>
      </header>
      <section className={`way-next c-${c?.color ?? 'lime'}`} aria-label="What to do next">
        <div className="way-bar" role="progressbar" aria-label="The whole path" aria-valuenow={past} aria-valuemin={0} aria-valuemax={allStops.length}><i style={{ width: `${(past / allStops.length) * 100}%` }} /></div>
        <p className="way-count">{past} of {allStops.length} behind you</p>
        {next && c ? <>
          <h2 ref={box} tabIndex={-1}><small>{past ? 'Next' : 'Start here'}: {c.kind.toLowerCase()}</small>{c.name}</h2>
          <p><Rich text={c.say} /></p>
          <div className="way-go">
            <Link to={c.to} viewTransition className="btn hot big" onClick={startPath}>{have > 0 ? `Go on: ${have} of ${of} done` : c.go}</Link>
            <button type="button" className="way-skip" onClick={() => pass([idOf(next)])}>Skip this</button>
          </div>
        </> : <>
          <h2 ref={box} tabIndex={-1}>You walked the whole path.</h2>
          <p>Now apply, and keep the answers fresh. <Link to="/interview" viewTransition>Practise interview questions</Link></p>
        </>}
      </section>
      {easy.length > 0 ? (
        <section className="way-know sheet">
          <h2>You may know some of this</h2>
          <p>In your skills check you said that you can explain and build {easy.length === 1 ? 'this' : 'these'}: {easy.map((s) => ('topic' in s ? storyBySlug(s.topic)!.topic : '')).join(', ')}. The interview questions stay, so you can prove it.</p>
          <button type="button" className="btn" onClick={() => pass(easy.map(idOf))}>{easy.length === 1 ? 'Skip this topic' : `Skip these ${easy.length} topics`}</button>
        </section>
      ) : p.asked.length === 0 && <p className="way-check">Been a developer for a while? <Link to="/me" viewTransition>Check your skills first</Link>, and see what you can skip.</p>}
      <div className="way-parts">
        {path.map((part, n) => {
          const left = part.stops.filter((s) => at(s) === 'open').length, here = !!next && part.stops.includes(next)
          return (
            <details key={`${n}-${here}`} name="parts" className="sheet" open={here}>
              <summary><span className="way-n" aria-hidden>{left ? n + 1 : <Check strokeWidth={3.5} />}</span><span><h2>{part.name}</h2><small>{part.when}. {left ? `${part.stops.length - left} of ${part.stops.length} behind you` : 'Finished'}</small></span><ChevronDown aria-hidden /></summary>
              <p>{part.can}</p>
              <ol>
                {part.stops.map((s) => {
                  const x = card(s, p.did), st = at(s), [got, all] = count(s, know)
                  return (
                    <li key={idOf(s)} className={`${st} ${s === next ? 'now' : ''}`}>
                      <i aria-hidden>{st === 'done' && <Check strokeWidth={4} />}</i>
                      <Link to={x.to} viewTransition onClick={startPath}><small>{x.kind}</small><b>{x.name}</b><span className="sr">{st === 'done' ? 'Finished' : st === 'skipped' ? 'Skipped' : s === next ? 'Next' : ''}</span></Link>
                      {st === 'skipped' ? <button type="button" className="way-skip" aria-label={`Bring back ${x.name}`} onClick={() => unskip(idOf(s))}>Bring back</button> : st === 'open' && got > 0 && <span className="way-got">{got} of {all}</span>}
                    </li>
                  )
                })}
              </ol>
            </details>
          )
        })}
      </div>
    </main>
  )
}
