import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useLocation, useParams, useSearchParams } from 'react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { algoBySlug } from '../data/algorithms'
import { extras } from '../data/build'
import { fixes } from '../data/fixes'
import { bySlug } from '../data/hops'
import { patterns } from '../data/patterns'
import { asks } from '../data/queries'
import { quizFor } from '../data/quizzes'
import { stories, storyBySlug, type Story } from '../data/stories'
import { setFirst, useProgress } from '../store'
import { Jump, Link } from '../ui/bits'
import { Examples } from '../ui/Code'
import { Menu } from '../ui/Menu'
import { PathCrumb, PathTurn, useKeep, useStop } from '../ui/OnPath'
import { Play, Words } from '../ui/Play'
import { Queries } from '../ui/Query'
import { ProblemCard } from '../ui/Problem'
import { Quiz } from '../ui/Quiz'
import { RealStory } from '../ui/Real'
import { Tale } from '../ui/Tale'
import { Badge } from '../ui/Badge'
import { Tokens } from '../ui/Tokens'
import { Trouble } from '../ui/Trouble'
import NotFound from './NotFound'

export default function StoryPage() {
  const story = storyBySlug(useParams().slug)
  return story ? <Topic key={story.slug} story={story} /> : <NotFound />
}

type Tab = 'story' | 'code' | 'quiz'
const tabs: [Tab, string][] = [['story', 'Story'], ['code', 'Code'], ['quiz', 'Quiz']]
/** Links from elsewhere point at a part of a tab. Anything else, such as a problem, is looked up below. */
const inTab: Record<string, Tab> = { story: 'story', real: 'story', cut: 'story', play: 'story', words: 'story', problem: 'story', code: 'code', examples: 'code', ask: 'code', fix: 'code', quiz: 'quiz', interview: 'quiz' }

/** One topic, in three tabs. A tab shows its own part and nothing else, and the address keeps it, so links and Back work. */
function Topic({ story }: { story: Story }) {
  const n = stories.indexOf(story), prev = stories[n - 1], next = stories[n + 1]
  const extra = extras[story.slug], hop = bySlug(story.slug), algo = algoBySlug(story.slug), quiz = quizFor(story.slug)!, set = asks[story.slug], fix = fixes[story.slug]
  const trouble = patterns.filter((p) => p.topic === story.slug)
  const questions = (extra ?? algo)!.interview.length
  const { first } = useProgress(), hash = useLocation().hash.slice(1), [params] = useSearchParams()
  const at = useStop(), keep = useKeep()
  // The tab the reader likes to start with, as it was when this page opened
  const [start] = useState<Tab>(params.has('problem') ? 'story' : first)
  const last = useRef(start), bar = useRef<HTMLElement>(null)
  const named = inTab[hash] ?? (set?.list.some((a) => a.id === hash) || fix?.some((p) => p.fn === hash) ? 'code' : undefined)
  const tab = named ?? (hash ? last.current : start)
  useEffect(() => { document.title = `${story.topic} | Codelantern` }, [story])
  useEffect(() => {
    if (last.current === tab) return
    last.current = tab
    window.speechSynthesis?.cancel()
    // The button that was pressed is hidden now, so the keyboard goes on from the tabs
    if (!document.activeElement?.checkVisibility() || document.activeElement === document.body) bar.current?.querySelector<HTMLElement>('[aria-current]')?.focus({ preventScroll: true })
  }, [tab])
  const parts: Record<Tab, ReactNode> = {
    story: <>
      <section aria-label="Story"><Tale story={story} way={at?.to} /></section>
      <section id="real" className={`tale paint c-${story.color}`}>
        <h2 className="tale-title">The same story, for real</h2>
        <RealStory story={story} />
      </section>
      {story.slug === 'jwt' && <section><h2>Look inside a token</h2><Badge /></section>}
      {story.slug === 'tokens' && <section><h2>See your own words in pieces</h2><Tokens /></section>}
      {hop && <section id="play" className={`c-${story.color}`}><h2>Try it, step by step</h2><Play hop={hop} /><div id="words"><Words hop={hop} open={hash === 'words'} /></div></section>}
      {trouble.length > 0 && <section id="problem"><h2>{trouble.length > 1 ? 'Problems it solves' : 'A problem it solves'}</h2><Trouble list={trouble} show={params.get('problem')} /></section>}
    </>,
    code: <>
      {set && <section id="ask"><h2>Write the queries yourself</h2><Queries slug={story.slug} set={set} /></section>}
      {extra && <section id="examples"><h2>Use it in your code</h2><Examples list={extra.examples} /></section>}
      {algo && <section id="examples">
        <h2>Solve it yourself</h2>
        <p className="learn-go"><Link className="btn hot big" to={keep(`/algorithms/${algo.slug}#solve`)} viewTransition>Solve {algo.problems.length} problems</Link><Link className="btn big" to={keep(`/algorithms/${algo.slug}#watch`)} viewTransition>Watch the code run</Link></p>
      </section>}
      {!set && fix && <section id="fix">
        <h2>Solve it yourself</h2>
        <p>These run on this page, in Python.</p>
        <div className="asks">{fix.map((p) => <ProblemCard key={p.fn} p={p} slug={story.slug} only="py" />)}</div>
      </section>}
    </>,
    quiz: <>
      <section><h2>Quick quiz</h2><Quiz slug={story.slug} quiz={quiz} /></section>
      <section id="interview">
        <h2>Ready for an interview?</h2>
        <p>{questions} questions about this topic. Say each answer out loud, then compare it with a strong one.</p>
        <p className="learn-go"><Link className="btn big" to={keep(`/interview?topic=${story.slug}`)} viewTransition>Practise the questions</Link></p>
      </section>
    </>,
  }
  const then = tab === 'story' ? 'code' : tab === 'code' ? 'quiz' : null
  return (
    <div className="wrap learn">
      <Menu current={story.slug} />
      <main id="main">
        <header className="learn-head">
          <PathCrumb />
          <h1>{story.topic}</h1>
          <p className="learn-what">{story.what}</p>
          <p><b>Why you need it:</b> {story.why}</p>
        </header>
        <nav className="learn-tabs" aria-label="Parts of this topic" ref={bar}>
          {tabs.map(([id, name]) => <Jump key={id} to={id} current={id === tab} onClick={() => { if (id !== 'quiz') setFirst(id) }}>{name}</Jump>)}
        </nav>
        {/* Hidden and not removed, so the page of the story and a running query are still there when you come back */}
        {tabs.map(([id]) => <div key={id} id={id} className="learn-tab" hidden={id !== tab}>{parts[id]}</div>)}
        {then && <p><Jump className="btn hot big" to={then}>{then === 'code' ? 'Now the code' : 'Now the quiz'}</Jump></p>}
        {at ? <PathTurn /> : <nav className="learn-turn" aria-label="Previous and next topic">
          {prev ? <Link to={`/story/${prev.slug}`} viewTransition><ArrowLeft aria-hidden /><span><small>Previous</small>{prev.topic}</span></Link> : <span />}
          {next && <Link to={`/story/${next.slug}`} viewTransition className={`paint c-${next.color}`}><span><small>Next</small>{next.topic}</span><ArrowRight aria-hidden /></Link>}
        </nav>}
      </main>
    </div>
  )
}
