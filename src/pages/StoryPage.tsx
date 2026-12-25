import { useEffect, type ReactNode } from 'react'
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
import { Link, Seg } from '../ui/bits'
import { Examples } from '../ui/Code'
import { Menu } from '../ui/Menu'
import { Play, Words } from '../ui/Play'
import { Queries } from '../ui/Query'
import { ProblemCard } from '../ui/Problem'
import { Quiz } from '../ui/Quiz'
import { RealStory } from '../ui/Real'
import { Tale } from '../ui/Tale'
import { Tokens } from '../ui/Tokens'
import { Trouble } from '../ui/Trouble'
import NotFound from './NotFound'

export default function StoryPage() {
  const story = storyBySlug(useParams().slug)
  return story ? <Topic key={story.slug} story={story} /> : <NotFound />
}

type Part = { id: string; name: string; body: ReactNode }

/** One topic on one page. The reader chooses if it starts with the story or with the code. */
function Topic({ story }: { story: Story }) {
  const n = stories.indexOf(story), prev = stories[n - 1], next = stories[n + 1]
  const extra = extras[story.slug], hop = bySlug(story.slug), algo = algoBySlug(story.slug), quiz = quizFor(story.slug)!, set = asks[story.slug], fix = fixes[story.slug]
  const trouble = patterns.filter((p) => p.topic === story.slug)
  const questions = (extra ?? algo)!.interview.length
  const { first } = useProgress(), { hash } = useLocation(), [params] = useSearchParams()
  useEffect(() => { document.title = `${story.topic} | Codelantern` }, [story])
  const tale: Part = { id: 'story', name: 'Story', body: <section key="story" id="story" aria-label="Story"><Tale story={story} /></section> }
  const real: Part = { id: 'real', name: 'For real', body: (
    <section key="real" id="real" className={`tale paint c-${story.color}`}>
      <h2 className="tale-title">The same story, for real</h2>
      <RealStory story={story} />
    </section>
  ) }
  const code: Part = { id: 'code', name: algo ? 'Problems' : 'Code', body: (
    <section key="code" id="code">
      <h2>{algo ? 'Solve it yourself' : 'Use it in your code'}</h2>
      {extra && <Examples list={extra.examples} />}
      {algo && <p className="learn-go"><Link className="btn hot big" to={`/algorithms/${algo.slug}#solve`} viewTransition>Solve {algo.problems.length} problems</Link><Link className="btn big" to={`/algorithms/${algo.slug}#watch`} viewTransition>Watch the code run</Link></p>}
    </section>
  ) }
  const tool: Part[] = story.slug === 'tokens' ? [{ id: 'cut', name: 'See the tokens', body: <section key="cut" id="cut"><h2>See your own words in pieces</h2><Tokens /></section> }] : []
  const ask: Part[] = set ? [{ id: 'ask', name: 'Write queries', body: <section key="ask" id="ask"><h2>Write the queries yourself</h2><Queries slug={story.slug} set={set} /></section> }]
    : fix ? [{ id: 'fix', name: 'Problems', body: (
      <section key="fix" id="fix">
        <h2>Solve it yourself</h2>
        <p>These run on this page, in Python.</p>
        <div className="asks">{fix.map((p) => <ProblemCard key={p.fn} p={p} slug={story.slug} only="py" />)}</div>
      </section>
    ) }] : []
  const parts: Part[] = [
    ...(first === 'code' ? [...tool, ...ask, code, tale, real] : [tale, real, ...tool, ...ask, code]),
    ...(hop ? [{ id: 'play', name: 'Try it', body: <section key="play" id="play" className={`c-${story.color}`}><h2>Try it, step by step</h2><Play hop={hop} /><div id="words"><Words hop={hop} open={hash === '#words'} /></div></section> }] : []),
    ...(trouble.length ? [{ id: 'problem', name: 'Problems it solves', body: <section key="problem" id="problem"><h2>{trouble.length > 1 ? 'Problems it solves' : 'A problem it solves'}</h2><Trouble list={trouble} show={params.get('problem')} /></section> }] : []),
    { id: 'quiz', name: 'Quiz', body: <section key="quiz" id="quiz"><h2>Quick quiz</h2><Quiz slug={story.slug} quiz={quiz} /></section> },
    { id: 'interview', name: 'Interview', body: (
      <section key="interview" id="interview">
        <h2>Ready for an interview?</h2>
        <p>{questions} questions about this topic. Say each answer out loud, then compare it with a strong one.</p>
        <p className="learn-go"><Link className="btn big" to={`/interview?topic=${story.slug}`} viewTransition>Practise the questions</Link></p>
      </section>
    ) },
  ]
  return (
    <div className="wrap learn">
      <Menu current={story.slug} />
      <main id="main">
        <header className="learn-head">
          <h1>{story.topic}</h1>
          <p className="learn-what">{story.what}</p>
          <p><b>Why you need it:</b> {story.why}</p>
          <div className="learn-first"><span aria-hidden>Start with</span><Seg label="Start every topic with" value={first} onChange={setFirst} options={[['story', 'The story'], ['code', algo ? 'The problems' : set ? 'The queries' : 'The code']]} /></div>
          <nav aria-label="On this page">{parts.map(({ id, name }) => <a key={id} href={`#${id}`}>{name}</a>)}</nav>
        </header>
        {parts.map((p) => p.body)}
        <nav className="learn-turn" aria-label="Previous and next topic">
          {prev ? <Link to={`/story/${prev.slug}`} viewTransition><ArrowLeft aria-hidden /><span><small>Previous</small>{prev.topic}</span></Link> : <span />}
          {next && <Link to={`/story/${next.slug}`} viewTransition className={`paint c-${next.color}`}><span><small>Next</small>{next.topic}</span><ArrowRight aria-hidden /></Link>}
        </nav>
      </main>
    </div>
  )
}
