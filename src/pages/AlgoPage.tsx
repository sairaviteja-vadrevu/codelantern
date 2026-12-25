import { useEffect } from 'react'
import { useLocation, useParams } from 'react-router'
import { ArrowRight } from 'lucide-react'
import { algoBySlug, algos, type Algo } from '../data/algorithms'
import { Link, Parts, Rich, Seg } from '../ui/bits'
import { setLang, useProgress } from '../store'
import { algoLangs, InterviewSet } from '../ui/Code'
import { Pip } from '../ui/art'
import { PathCrumb, PathTurn, useKeep, useStop } from '../ui/OnPath'
import { Player } from '../ui/Player'
import { ProblemCard } from '../ui/Problem'
import NotFound from './NotFound'

export default function AlgoPage() {
  const a = algoBySlug(useParams().slug)
  return a ? <Lesson key={a.slug} a={a} /> : <NotFound />
}

function Lesson({ a }: { a: Algo }) {
  useEffect(() => { document.title = `${a.name}: ${a.title} | Codelantern` }, [a])
  const { lang } = useProgress()
  const hash = useLocation().hash.slice(1)
  const part = hash === 'interview' ? hash : hash === 'solve' || a.problems.some((p) => p.fn === hash) ? 'solve' : 'watch'
  const at = useStop(), keep = useKeep()
  const next = algos[algos.indexOf(a) + 1]
  return (
    <main id="main" className={`c-${a.color}`}>
      <header className="hop-head algo-head">
        <div className="wrap">
          <div><PathCrumb /><h1>{a.title}</h1><p>{a.line} <Link to={keep(`/story/${a.slug}`)} viewTransition>See it as a story</Link></p>
            <Parts now={part} list={[['watch', 'Watch'], ['solve', 'Solve'], ['interview', 'Interview']]} />
          </div>
        </div>
      </header>

      {part === 'watch' && <div className="work" id="watch">
        <div className="wrap">
          <section className="story sheet" aria-labelledby="idea">
            <div className="step">
              <h2 id="idea">{a.name}</h2>
              {a.idea.map((b) => <p key={b}><Rich text={b} /></p>)}
              <p className="like"><b>Think of it as</b> <Rich text={a.like} /></p>
              <details className="more-about"><summary>When to use it</summary>
              <h3>Reach for it when</h3>
              <ul className="notes">{a.signs.map((s) => <li key={s}>{s}</li>)}</ul>
              <h3>Where you have already met it</h3>
              <ul className="notes">{a.real.map((s) => <li key={s}><Rich text={s} /></li>)}</ul></details>
            </div>
          </section>
          <section className="stage sheet" aria-label="Watch it move"><Player demos={a.demos} /></section>
        </div>
      </div>}

      {part === 'solve' && <section className="band flood paint" id="solve" aria-labelledby="solve-h">
        <div className="wrap">
          <div className="band-head"><h2 id="solve-h">Now you</h2><p>Write your answer and run it right here. Your code is saved in this browser.</p>
            <Seg label="Language" value={lang} onChange={setLang} options={algoLangs} /></div>
          <div className="asks">{a.problems.map((p) => <ProblemCard key={p.fn} p={p} slug={a.slug} />)}</div>
        </div>
      </section>}

      {part === 'interview' && <section className="band sheeted" style={{ borderTop: 0 }} id="interview" aria-labelledby="interview-h">
        <div className="wrap">
          <div className="band-head"><h2 id="interview-h">Explain it in an interview</h2><p>Getting the code right is half of it. Say your answer out loud first, then compare.</p></div>
          <InterviewSet list={a.interview} />
        </div>
      </section>}

      {at ? <div className="wrap algo-way"><PathTurn /></div> : <Link to={next ? `/algorithms/${next.slug}` : '/algorithms'} viewTransition className={`next c-${next?.color ?? 'yellow'}`}>
        <div className="wrap">
          <Pip width={84} style={{ flex: 'none' }} mood={next ? 'ok' : 'yay'} />
          <div><h2>{next ? `Next: ${next.name}` : 'That is all of them. Back to the list'}</h2></div>
          <ArrowRight className="go" strokeWidth={3} aria-hidden />
        </div>
      </Link>}
    </main>
  )
}
