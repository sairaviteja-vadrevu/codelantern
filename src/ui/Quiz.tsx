import { Check, RotateCcw, X } from 'lucide-react'
import type { Question } from '../data/hops'
import { answer, clearQuiz, markDid, useProgress } from '../store'
import { Pip } from './art'
import { Rich } from './bits'

export function Quiz({ slug, quiz }: { slug: string; quiz: Question[] }) {
  const p = useProgress()
  const picks = quiz.map((_, i) => p.answers[`${slug}/${i}`])
  const all = picks.every((x) => x !== undefined)
  // Answering everything finishes a topic, also for people who skip the story
  const choose = (i: number, n: number) => {
    if (picks[i] !== undefined) return
    answer(slug, i, n)
    if (picks.every((x, k) => k === i || x !== undefined)) markDid('story', slug)
  }
  const right = picks.filter((x, i) => x === quiz[i].a).length
  return (
    <div className="quiz">
      {quiz.map((q, i) => {
        const pick = picks[i]
        return (
          <div className="q" key={q.q}>
            <h3 id={`q${i}`}><Rich text={q.q} /></h3>
            <div>
              <div className="opts" role="group" aria-labelledby={`q${i}`}>
                {q.options.map((o, n) => {
                  const cls = pick === undefined ? '' : n === q.a ? 'right' : n === pick ? 'wrong' : ''
                  return (
                    <button key={o} type="button" className={`opt ${cls}`} aria-disabled={pick !== undefined || undefined} onClick={() => choose(i, n)}>
                      <span><Rich text={o} /></span>{cls === 'right' ? <Check aria-label="Correct answer" /> : cls === 'wrong' ? <X aria-label="Your answer" /> : null}
                    </button>
                  )
                })}
              </div>
              <div aria-live="polite">{pick !== undefined && <p className="why" style={{ marginTop: 14 }}><b>{pick === q.a ? 'Right.' : 'Not quite.'}</b> <Rich text={q.why} /></p>}</div>
            </div>
          </div>
        )
      })}
      {all && (
        <div className="lab-row" style={{ gap: 20 }}>
          <Pip mood={right === quiz.length ? 'yay' : 'ok'} fill="var(--yellow)" width={66} />
          <p style={{ font: '720 1.25rem/1.3 var(--head)' }}>{right} of {quiz.length} right.</p>
          <button type="button" className="btn small" onClick={() => clearQuiz(slug)}><RotateCcw />Try the questions again</button>
        </div>
      )}
    </div>
  )
}
