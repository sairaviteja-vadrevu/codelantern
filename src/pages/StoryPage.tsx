import { useEffect } from 'react'
import { useParams } from 'react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { algoBySlug } from '../data/algorithms'
import { extras } from '../data/build'
import { bySlug } from '../data/hops'
import { quizFor } from '../data/quizzes'
import { stories, storyBySlug, type Story } from '../data/stories'
import { Link } from '../ui/bits'
import { Examples } from '../ui/Code'
import { Menu } from '../ui/Menu'
import { Quiz } from '../ui/Quiz'
import { RealStory } from '../ui/Real'
import { Tale } from '../ui/Tale'
import NotFound from './NotFound'

export default function StoryPage() {
  const story = storyBySlug(useParams().slug)
  return story ? <Topic key={story.slug} story={story} /> : <NotFound />
}

/** One topic on one page: what it is, the story, the real thing, the code, a quiz. */
function Topic({ story }: { story: Story }) {
  const n = stories.indexOf(story), prev = stories[n - 1], next = stories[n + 1]
  const extra = extras[story.slug], hop = bySlug(story.slug), algo = algoBySlug(story.slug), quiz = quizFor(story.slug)
  const questions = (extra ?? algo)!.interview.length
  useEffect(() => { document.title = `${story.topic} | Ten Hops` }, [story])
  const parts = [['story', 'Story'], ['real', 'For real'], ['code', algo ? 'Problems' : 'Code'], ...(quiz ? [['quiz', 'Quiz']] : []), ['interview', 'Interview']]
  return (
    <div className="wrap learn">
      <Menu current={story.slug} />
      <main id="main">
        <header className="learn-head">
          <h1>{story.topic}</h1>
          <p className="learn-what">{story.what}</p>
          <p><b>Why you need it:</b> {story.why}</p>
          <nav aria-label="On this page">{parts.map(([id, name]) => <a key={id} href={`#${id}`}>{name}</a>)}</nav>
        </header>
        <section id="story" aria-label="Story"><Tale story={story} /></section>
        <section id="real" className={`tale paint c-${story.color}`}>
          <h2 className="tale-title">The same story, for real</h2>
          <RealStory story={story} />
        </section>
        <section id="code">
          <h2>{algo ? 'Solve it yourself' : 'Use it in your code'}</h2>
          {extra && <Examples list={extra.examples} />}
          {algo && <p className="learn-go"><Link className="btn hot big" to={`/algorithms/${algo.slug}#solve`} viewTransition>Solve {algo.problems.length} problems</Link><Link className="btn big" to={`/algorithms/${algo.slug}#watch`} viewTransition>Watch the code run</Link></p>}
          {hop && <p className="learn-go"><Link className="btn big" to={`/hop/${hop.slug}`} viewTransition>Play with it, step by step</Link></p>}
        </section>
        {quiz && <section id="quiz"><h2>Quick quiz</h2><Quiz hop={{ slug: story.slug, quiz }} /></section>}
        <section id="interview">
          <h2>Ready for an interview?</h2>
          <p>{questions} questions about this topic. Say each answer out loud, then compare it with a strong one.</p>
          <p className="learn-go"><Link className="btn big" to={`/interview?topic=${story.slug}`} viewTransition>Practise the questions</Link></p>
        </section>
        <nav className="learn-turn" aria-label="Previous and next topic">
          {prev ? <Link to={`/story/${prev.slug}`} viewTransition><ArrowLeft aria-hidden /><span><small>Previous</small>{prev.topic}</span></Link> : <span />}
          {next && <Link to={`/story/${next.slug}`} viewTransition className={`paint c-${next.color}`}><span><small>Next</small>{next.topic}</span><ArrowRight aria-hidden /></Link>}
        </nav>
      </main>
    </div>
  )
}
