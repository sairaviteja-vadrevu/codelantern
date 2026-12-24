import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation, useParams, useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { bySlug, hops, type Hop } from '../data/hops'
import { labs } from '../labs'
import { markDid, markSeen, useProgress } from '../store'
import { Jump, Link, Parts, reduced, Rich } from '../ui/bits'
import { Pip } from '../ui/art'
import { Quiz } from '../ui/Quiz'
import { CopyBtn, Examples, InterviewSet } from '../ui/Code'
import { extras } from '../data/build'
import NotFound from './NotFound'

export default function HopPage() {
  const hop = bySlug(useParams().slug)
  return hop ? <Lesson key={hop.slug} hop={hop} /> : <NotFound />
}

function Lesson({ hop }: { hop: Hop }) {
  const [params, setParams] = useSearchParams()
  const last = hop.steps.length - 1
  const step = Math.min(last, Math.max(0, (Number(params.get('step')) || 1) - 1))
  const p = useProgress()
  const head = useRef<HTMLHeadingElement>(null)
  const story = useRef<HTMLElement>(null)
  const dir = useRef(1)
  const Lab = labs[hop.slug]
  const next = hops[hop.n % hops.length]
  const s = hop.steps[step]
  const extra = extras[hop.slug]
  const hash = useLocation().hash.slice(1)
  const part = ['code', 'check', 'interview'].includes(hash) ? hash : 'learn'

  useEffect(() => { document.title = `${hop.name}: ${hop.title} | Ten Hops` }, [hop])
  useEffect(() => markSeen(hop.slug, step), [hop.slug, step])
  // One bright button at a time: the machine's first, then “Next step”.
  const [overAt, setOverAt] = useState(-1)
  const over = overAt === step
  const did = over || p.did.includes(`${hop.slug}/step-${step}`)
  const done = useCallback(() => { setOverAt(step); markDid(hop.slug, `step-${step}`) }, [hop.slug, step])

  const goto = useCallback((n: number, focus = true) => {
    if (n < 0 || n > last) return
    dir.current = n > step ? 1 : -1
    setParams({ step: String(n + 1) }, { replace: true, preventScrollReset: true })
    if (!focus) return
    const el = story.current!
    if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' })
    setTimeout(() => head.current?.focus({ preventScroll: true }), 220)
  }, [last, setParams, step])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || (e.target instanceof Element && e.target.closest('input, textarea, dialog, .shape'))) return
      if (e.key === 'ArrowRight') goto(step + 1, false)
      if (e.key === 'ArrowLeft') goto(step - 1, false)
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [goto, step])

  return (
    <main id="main" className={`c-${hop.color}`}>
      <header className="hop-head" style={{ viewTransitionName: 'hop-square' }}>
        <div className="wrap">
          <span className="bignum" aria-hidden>{hop.n}</span>
          <div><h1>{hop.title}</h1><p>{hop.line} <Link to={`/story/${hop.slug}`} viewTransition>See it as a story</Link></p>
            <Parts now={part} list={[['learn', 'Try it'], ['code', 'Code'], ['check', 'Words and quiz'], ['interview', 'Interview']]} />
          </div>
        </div>
      </header>

      {part === 'learn' && <div className="work" id="learn">
        <div className="wrap">
          <section className="story sheet" ref={story} aria-label="Lesson">
            <p className="cap step-of">Step {step + 1} of {hop.steps.length}</p>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step} className="step" initial={{ x: 26 * dir.current, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -14 * dir.current, opacity: 0, transition: { duration: 0.09 } }} transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}>
                <h2 ref={head} tabIndex={-1}>{s.title}</h2>
                {s.body.map((b) => <p key={b}><Rich text={b} /></p>)}
                {s.like && <p className="like"><b>Think of it as</b> <Rich text={s.like} /></p>}
              </motion.div>
            </AnimatePresence>
          </section>

          <section className={`stage sheet ${over ? 'over' : ''}`} aria-label={`Lab: ${hop.lab}`}>
            <p className="your-turn"><span className="box">{did && <motion.span key={step} initial={{ scale: 2.4, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}><Check /></motion.span>}</span><span>{s.do}<span className="sr">{did ? ' (done)' : ''}</span></span></p>
            <Lab key={step} step={step} done={done} />
            <div className="steer">
              <button type="button" className="btn icon" aria-label="Previous step" disabled={step === 0} onClick={() => goto(step - 1)}><ArrowLeft /></button>
              {step < last
                ? <button type="button" className={`btn ${over ? 'hot' : ''}`} onClick={() => goto(step + 1)}>Next step<ArrowRight /></button>
                : <Jump to="code" className={`btn ${over ? 'hot' : ''}`}>See the code<ArrowRight /></Jump>}
            </div>
          </section>
        </div>
      </div>}

      {extra && part === 'code' && (
        <section className="band flood paint" id="code" aria-labelledby="code-h">
          <div className="wrap">
            <div className="band-head"><h2 id="code-h">Now in real code</h2><p>Pick a tab, set it up and try it yourself.</p></div>
            <Examples list={extra.examples} />
          </div>
        </section>
      )}

      {part === 'check' && <><section className="band sheeted" style={{ borderTop: 0 }} id="check" aria-labelledby="words">
        <div className="wrap">
          <div className="band-head"><h2 id="words">Words worth knowing</h2><p>The terms people use for this square, said plainly.</p></div>
          <dl className="terms">
            {hop.terms.map((t) => <div key={t.term}><dt>{t.term}</dt><dd>{t.what}</dd><dd>{t.like}</dd></div>)}
          </dl>
          {hop.commands && <>
            <h2 className="h2" style={{ margin: 'clamp(40px, 5vw, 64px) 0 20px' }}>For your own terminal</h2>
            <ul className="cmds">{hop.commands.map((c) => <li key={c.cmd}><code>{c.cmd}</code><p>{c.does}</p><CopyBtn text={c.cmd} /></li>)}</ul>
          </>}
        </div>
      </section>

      <section className="band" aria-labelledby="check-h">
        <div className="wrap">
          <div className="band-head"><h2 id="check-h">Check what stuck</h2><p>Three questions. A wrong answer is fine, you get the reason either way.</p></div>
          <Quiz hop={hop} />
        </div>
      </section></>}

      {extra && part === 'interview' && (
        <section className="band sheeted" style={{ borderTop: 0 }} id="interview" aria-labelledby="interview-h">
          <div className="wrap">
            <div className="band-head"><h2 id="interview-h">Explain it in an interview</h2><p>Say your answer out loud first. Then open the question and compare.</p></div>
            <InterviewSet list={extra.interview} />
          </div>
        </section>
      )}

      <Link to={hop.n === 10 ? '/patterns' : `/hop/${next.slug}`} viewTransition className={`next c-${hop.n === 10 ? 'orange' : next.color}`}>
        <div className="wrap">
          <Pip width={84} style={{ flex: 'none' }} mood={hop.n === 10 ? 'yay' : 'ok'} />
          <div><h2>{hop.n === 10 ? 'You crossed the court. Now go and fix things' : `Hop to ${next.n}: ${next.title}`}</h2></div>
          <ArrowRight className="go" strokeWidth={3} aria-hidden />
        </div>
      </Link>
    </main>
  )
}
