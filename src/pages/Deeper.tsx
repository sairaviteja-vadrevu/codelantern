import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { algos } from '../data/algorithms'
import { fixCount } from '../data/fixes'
import { asks } from '../data/queries'
import { groups } from '../data/stories'
import { Link } from '../ui/bits'

export default function Deeper() {
  useEffect(() => { document.title = 'Practice | Codelantern' }, [])
  return (
    <main id="main">
      <div className="wrap page-head">
        <h1>Practice</h1>
        <p>You know the story. Now get it into your fingers.</p>
      </div>
      <div className="wrap bento">
        <Link to="/path" viewTransition className="tile wide c-lime"><h2>My path</h2><p>Not sure what to do next? One clear order, from your first API to the interview.</p><ArrowRight aria-hidden /></Link>
        <Link to="/project" viewTransition className="tile c-sky"><h2>Build a real app</h2><p>A link shortener in Python, step by step: from an empty folder to your own server.</p><ArrowRight aria-hidden /></Link>
        <Link to="/project/documents" viewTransition className="tile c-lilac"><h2>Build an app with AI</h2><p>Your second project: ask your own documents, and see which page the answer is from.</p><ArrowRight aria-hidden /></Link>
        <Link to="/me" viewTransition className="tile c-lime"><h2>My skills</h2><p>See what you already know, what to learn next, and how to talk about your work.</p><ArrowRight aria-hidden /></Link>
        <Link to="/interview" viewTransition className="tile c-yellow"><h2>Interview practice</h2><p>One question at a time. Say it out loud, then compare.</p><ArrowRight aria-hidden /></Link>
        <Link to="/algorithms" viewTransition className="tile c-orange"><h2>Solve problems</h2><p>{algos.reduce((n, a) => n + a.problems.length, 0)} coding problems you can run right here.</p><ArrowRight aria-hidden /></Link>
        <Link to="/story/sql-joins#ask" viewTransition className="tile c-pink"><h2>Ask a database</h2><p>{Object.values(asks).reduce((n, a) => n + a.list.length, 0)} questions in SQL and MongoDB. You write the query, and see the rows.</p><ArrowRight aria-hidden /></Link>
        <Link to="/story/concurrency#fix" viewTransition className="tile c-sky"><h2>Fix what breaks at rush hour</h2><p>{fixCount(groups.find((g) => g.slugs.includes('concurrency'))!.slugs)} problems in Python: races, deadlocks and too much waiting.</p><ArrowRight aria-hidden /></Link>
        <Link to="/story/llm" viewTransition className="tile c-orange"><h2>Look inside an AI</h2><p>Cut a sentence into tokens, search by meaning, and write the loop of an agent.</p><ArrowRight aria-hidden /></Link>
        <Link to="/cheatsheet" viewTransition className="tile c-yellow"><h2>Cheat sheet</h2><p>Every idea on one page.</p><ArrowRight aria-hidden /></Link>
      </div>
    </main>
  )
}
