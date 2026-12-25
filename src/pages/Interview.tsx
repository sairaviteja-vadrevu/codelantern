import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { extras } from '../data/build'
import { algos } from '../data/algorithms'
import { real } from '../data/real'
import { stories, storyBySlug } from '../data/stories'
import { bringBack, day, markDid, putOff, useProgress } from '../store'
import { Link, Rich } from '../ui/bits'
import { Code, inLang } from '../ui/Code'
import { PathCrumb, PathTurn, useKeep } from '../ui/OnPath'
import { Cover } from '../ui/Tale'

const all = stories.flatMap((s) => (extras[s.slug]?.interview ?? algos.find((a) => a.slug === s.slug)?.interview ?? []).map((x, i) => ({ ...x, slug: s.slug, id: `${s.slug}-${'was' in x && x.was !== undefined ? x.was : i}` })))

/** One question at a time. Say it out loud, then compare. */
export default function InterviewPage() {
  const [params, setParams] = useSearchParams()
  const topic = storyBySlug(params.get('topic') ?? undefined)
  const p = useProgress(), keep = useKeep()
  const list = topic ? all.filter((x) => x.slug === topic.slug) : all
  const knows = (id: string) => p.did.includes(`drill/${id}`)
  const known = list.filter((x) => knows(x.id)).length
  // Questions put off come back the next day, before the new ones.
  const today = day()
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLElement>(null)
  const moved = useRef(false)
  const left = list.filter((x) => !knows(x.id) && !(p.later[x.id] > today)).sort((a, b) => +!!p.later[b.id] - +!!p.later[a.id])
  const waiting = list.filter((x) => !knows(x.id) && p.later[x.id] > today).map((x) => x.id)
  const x = left[0] && { ...left[0], ...inLang(left[0], p.lang) }
  useEffect(() => { document.title = 'Interview practice | Codelantern' }, [])
  useEffect(() => { if (moved.current) box.current?.focus({ preventScroll: true }) }, [x?.id, open])
  const step = (f: () => void) => { moved.current = true; f(); setOpen(false); scrollTo({ top: 0 }) }
  const story = x && storyBySlug(x.slug)!
  return (
    <main id="main" className="wrap drill-page">
      <header>
        <PathCrumb />
        <h1>Interview practice</h1>
        <p>Say your answer out loud, as if to a five-year-old. Then compare.</p>
        <label className="drill-pick">Topic
          <select className="field" value={topic?.slug ?? ''} onChange={(e) => { setOpen(false); setParams(e.target.value ? { topic: e.target.value } : {}, { replace: true, preventScrollReset: true }) }}>
            <option value="">Everything</option>
            {stories.map((s) => <option key={s.slug} value={s.slug}>{s.topic}</option>)}
          </select>
        </label>
        <p className="cap" aria-live="polite">You know {known} of {list.length}{waiting.length > 0 && `. ${waiting.length} ${waiting.length === 1 ? 'comes' : 'come'} back tomorrow`}</p>
      </header>
      {x ? (
        <article className={`drill sheet c-${story!.color}`} key={x.id} ref={box} tabIndex={-1} aria-label="Question">
          <div className="drill-q"><h2>{x.q}</h2><Link to={keep(`/story/${x.slug}`)} viewTransition aria-label={`Hint: the story “${story!.title}”`}><Cover story={story!} /><span>Need a hint?</span></Link></div>
          {!open ? <button type="button" className="btn hot big" onClick={() => { moved.current = true; setOpen(true) }}>Show a strong answer</button> : <>
            <p className="like"><b>In one breath:</b> {real[x.slug].keep}</p>
            <div className="reply">
              <div className="strong"><h3>A strong answer</h3>{x.answer.map((a) => <p key={a}><Rich text={a} /></p>)}{x.code && <Code files={[x.code]} />}</div>
              <dl>
                <div><dt>Where people slip</dt><dd><Rich text={x.trap} /></dd></div>
                <div><dt>Likely follow-up</dt><dd><Rich text={x.next} /></dd></div>
              </dl>
            </div>
            <div className="drill-end">
              <button type="button" className="btn hot big" onClick={() => step(() => markDid('drill', x.id))}>I knew it</button>
              <button type="button" className="btn big" onClick={() => step(() => putOff(x.id))}>Ask me tomorrow</button>
            </div>
          </>}
        </article>
      ) : (
        <article className="drill sheet" ref={box} tabIndex={-1}>
          <h2>{waiting.length ? 'That is all for today.' : 'You know them all.'}</h2>
          {waiting.length > 0 && <button type="button" className="btn hot big" onClick={() => step(() => bringBack(waiting))}>Ask me now</button>}
          <p>{topic ? <Link to="/interview">Practise every topic</Link> : <Link to="/cheatsheet" viewTransition>Read the cheat sheet once more before the interview</Link>}</p>
        </article>
      )}
      <PathTurn />
    </main>
  )
}
