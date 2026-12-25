import { useEffect, useRef } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { problems } from '../data/algorithms/problems'
import { fixes } from '../data/fixes'
import { allStops, count, enough, idOf, known, path, state, type Know, type Stop } from '../data/path'
import { findStep } from '../data/projects'
import { asks } from '../data/queries'
import { finished, level } from '../data/skills'
import { stories, storyBySlug } from '../data/stories'
import { skip, startPath, unskip, useProgress } from '../store'
import { Link, Rich } from '../ui/bits'
import '../ui/path.css'

type Card = { kind: string; name: string; to: string; say: string; go: string; color: string }

/** What a stop is called, and where it leads */
function card(s: Stop, did: string[]): Card {
  if ('topic' in s) { const t = storyBySlug(s.topic)!; return { kind: 'Learn', name: t.topic, to: `/story/${s.topic}`, say: t.why, go: 'Learn it', color: t.color } }
  if ('build' in s) { const { p, n } = findStep(s.build)!, b = p.steps[n]; return { kind: 'Build', name: b.name, to: `/project/${b.slug}`, say: `${p.name}, step ${n + 1}. ${b.why[0]}`, go: 'Build it', color: 'sky' } }
  if ('tell' in s) return { kind: 'Tell', name: 'Your work as a story', to: '/me#stories', say: 'Turn something you built into an interview answer. The link shortener is a good one.', go: 'Write it', color: 'pink' }
  if ('drill' in s) { const t = storyBySlug(s.drill)!; return { kind: 'Say it', name: `Questions about ${t.topic}`, to: `/interview?topic=${s.drill}`, say: `Answer out loud, then compare. Go on when you know ${enough} of them.`, go: 'Practise', color: 'yellow' } }
  if ('ask' in s) {
    const list = asks[s.ask].list, open = list.find((a) => !did.includes(`${s.ask}/${a.id}`)) ?? list[0]
    return { kind: 'Query', name: `${list.length} questions: ${storyBySlug(s.ask)!.topic}`, to: `/story/${s.ask}#${open.id}`, say: 'Write the queries yourself, and run them on the page.', go: 'Write queries', color: 'pink' }
  }
  if ('fix' in s) {
    const list = fixes[s.fix], open = list.find((x) => !did.includes(`${s.fix}/${x.fn}`)) ?? list[0]
    return { kind: 'Solve', name: list.map((x) => x.title).join(', '), to: `/story/${s.fix}#${open.fn}`, say: list.every((x) => x.given) ? 'Code with a real mistake in it. Find it, fix it, and run it on the page.' : 'Write the code in Python, and run it on the page.', go: 'Solve', color: 'orange' }
  }
  const list = s.fns.map((fn) => problems[s.solve].find((x) => x.fn === fn)!), open = list.find((x) => !did.includes(`${s.solve}/${x.fn}`)) ?? list[0]
  return { kind: 'Solve', name: list.map((x) => x.title.replace(/\.$/, '')).join(', '), to: `/algorithms/${s.solve}#${open.fn}`, say: `${list.length === 1 ? 'One coding problem' : `${list.length} coding problems`} about ${storyBySlug(s.solve)!.topic.toLowerCase()}. Try for 20 minutes before you open a hint.`, go: 'Solve', color: 'orange' }
}

export default function PathPage() {
  const p = useProgress()
  const know: Know = { did: p.did, told: p.stories.filter(finished).length, asks: (slug) => asks[slug].list.map((a) => a.id), fixes: (slug) => fixes[slug].map((x) => x.fn) }
  const at = (s: Stop) => state(s, know)
  const next = allStops.find((s) => at(s) === 'open')
  const c = next && card(next, p.did), [have, of] = next ? count(next, know) : [0, 0]
  const past = allStops.filter((s) => at(s) !== 'open').length
  const easy = known(know, (slug) => level(p.can, slug) === 'strong')
  const off = stories.filter((s) => !allStops.some((x) => 'topic' in x && x.topic === s.slug))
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
      <p className="way-off">Not on this path, because backend interviews ask less about them: {off.map((s, i) => <span key={s.slug}>{i > 0 && ', '}<Link to={`/story/${s.slug}`} viewTransition>{s.topic}</Link></span>)}.</p>
    </main>
  )
}
