import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { glossary, hops } from '../data/hops'
import { algos } from '../data/algorithms'
import { patterns } from '../data/patterns'
import { isDone, useProgress } from '../store'
import { Link } from '../ui/bits'

export default function Deeper() {
  const p = useProgress()
  useEffect(() => { document.title = 'Practice | Ten Hops' }, [])
  return (
    <main id="main">
      <div className="wrap page-head">
        <h1>Practice</h1>
        <p>You know the story. Now get it into your fingers.</p>
      </div>
      <div className="wrap bento">
        <Link to="/project" viewTransition className="tile wide c-sky"><h2>Build a real app</h2><p>A link shortener in Python, step by step: from an empty folder to your own server.</p><ArrowRight aria-hidden /></Link>
        <Link to="/me" viewTransition className="tile wide c-lilac"><h2>My skills</h2><p>See what you already know, what to learn next, and how to talk about your work.</p><ArrowRight aria-hidden /></Link>
        <Link to="/interview" viewTransition className="tile c-yellow"><h2>Interview practice</h2><p>One question at a time. Say it out loud, then compare.</p><ArrowRight aria-hidden /></Link>
        <Link to="/algorithms" viewTransition className="tile c-orange"><h2>Solve problems</h2><p>{algos.reduce((n, a) => n + a.problems.length, 0)} coding problems you can run right here.</p><ArrowRight aria-hidden /></Link>
        <Link to="/cheatsheet" viewTransition className="tile c-lime"><h2>Cheat sheet</h2><p>Every idea on one page.</p><ArrowRight aria-hidden /></Link>
      </div>
      <section className="band sheeted" aria-label="Topics">
        <div className="wrap">
          <div className="band-head"><h2>Build and break things</h2><p>Each topic has a small machine to play with, and full code to copy.</p></div>
          <ol className="toc" style={{ marginTop: 0 }}>
            {hops.map((h) => {
              const seen = p.seen[h.slug]
              return <li key={h.slug} className={`c-${h.color}`}><Link to={`/hop/${h.slug}`} viewTransition><span className="num" aria-hidden>{h.n}</span><h3>{h.name}</h3><p className="side">{isDone(p, h.slug, h.steps.length, h.quiz.length) ? 'Finished' : seen !== undefined ? `You reached step ${seen + 1} of ${h.steps.length}` : h.line}</p></Link></li>
            })}
          </ol>
        </div>
      </section>
      <p className="wrap more-links"><Link to="/patterns" viewTransition>Fix a problem: {patterns.length} design patterns, by symptom</Link><Link to="/glossary" viewTransition>Look up a word: {glossary.length} terms in plain words</Link></p>
    </main>
  )
}
