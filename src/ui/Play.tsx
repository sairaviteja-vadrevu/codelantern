import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, ArrowRight, Check } from 'lucide-react'
import type { Hop } from '../data/hops'
import { labs } from '../labs'
import { markDid, markSeen, useProgress } from '../store'
import { Jump, reduced, Rich } from './bits'
import { CopyBtn } from './Code'

/** A small machine with one task for each step. It opens where the reader stopped. */
export function Play({ hop }: { hop: Hop }) {
  const last = hop.steps.length - 1
  const fit = (n: number) => Math.min(last, Math.max(0, n))
  const [params] = useSearchParams()
  const asked = Number(params.get('step')) || 0
  const p = useProgress()
  const did = (n: number) => p.did.includes(`${hop.slug}/step-${n}`)
  const [step, setStep] = useState(() => {
    if (asked) return fit(asked - 1)
    return hop.steps.every((_, n) => did(n)) ? 0 : fit(p.seen[hop.slug] ?? 0)
  })
  // A search result can point at a step while this page is already open
  useEffect(() => { if (asked) setStep(Math.min(last, Math.max(0, asked - 1))) }, [asked, last])
  const head = useRef<HTMLHeadingElement>(null)
  const box = useRef<HTMLDivElement>(null)
  const dir = useRef(1)
  const Lab = labs[hop.slug]
  const s = hop.steps[step]
  // One bright button at a time: the machine's first, then “Next step”.
  const [overAt, setOverAt] = useState(-1)
  const over = overAt === step
  const done = useCallback(() => { setOverAt(step); markSeen(hop.slug, step); markDid(hop.slug, `step-${step}`) }, [hop.slug, step])
  const goto = (n: number) => {
    dir.current = n > step ? 1 : -1
    setStep(n)
    markSeen(hop.slug, n)
    if (box.current!.getBoundingClientRect().top < 0) box.current!.scrollIntoView({ block: 'start', behavior: reduced() ? 'auto' : 'smooth' })
    setTimeout(() => head.current?.focus({ preventScroll: true }), 220)
  }
  const tick = over || did(step)
  return (
    <div className="play" ref={box}>
      <div className="play-in">
        <div className="story sheet">
          <p className="cap step-of">Step {step + 1} of {hop.steps.length}</p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} className="step" initial={{ x: 26 * dir.current, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -14 * dir.current, opacity: 0, transition: { duration: 0.09 } }} transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}>
              <h3 ref={head} tabIndex={-1}>{s.title}</h3>
              {s.body.map((b) => <p key={b}><Rich text={b} /></p>)}
              {s.like && <p className="like"><b>Think of it as</b> <Rich text={s.like} /></p>}
            </motion.div>
          </AnimatePresence>
        </div>
        <div className={`stage sheet ${over ? 'over' : ''}`} role="group" aria-label={hop.lab}>
          <p className="your-turn"><span className="box">{tick && <motion.span key={step} initial={{ scale: 2.4, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}><Check /></motion.span>}</span><span>{s.do}<span className="sr">{tick ? ' (done)' : ''}</span></span></p>
          <Lab key={step} step={step} done={done} />
          <div className="steer">
            <button type="button" className="btn icon" aria-label="Previous step" disabled={step === 0} onClick={() => goto(step - 1)}><ArrowLeft /></button>
            {step < last
              ? <button type="button" className={`btn ${over ? 'hot' : ''}`} onClick={() => goto(step + 1)}>Next step<ArrowRight /></button>
              : <Jump to="code" className={`btn ${over ? 'hot' : ''}`}>Now the code<ArrowRight /></Jump>}
          </div>
        </div>
      </div>
    </div>
  )
}

/** Everything people say about this topic, folded away until somebody needs it */
export function Words({ hop, open }: { hop: Hop; open: boolean }) {
  const [show, setShow] = useState(open)
  useEffect(() => { if (open) setShow(true) }, [open])
  return (
    <details className="ask words" open={show} onToggle={(e) => setShow(e.currentTarget.open)}>
      <summary><h3>{hop.terms.length} words people use{hop.commands ? ', and commands to try' : ''}</h3><i aria-hidden /></summary>
      <div className="words-in">
        <dl className="terms">{hop.terms.map((t) => <div key={t.term}><dt>{t.term}</dt><dd>{t.what}</dd><dd>{t.like}</dd></div>)}</dl>
        {hop.commands && <>
          <h4>For your own terminal</h4>
          <ul className="cmds">{hop.commands.map((c) => <li key={c.cmd}><code>{c.cmd}</code><p>{c.does}</p><CopyBtn text={c.cmd} /></li>)}</ul>
        </>}
      </div>
    </details>
  )
}
