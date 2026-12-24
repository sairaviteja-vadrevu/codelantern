import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { groups, stories, type Scene } from '../data/stories'
import { useProgress } from '../store'
import { Link } from '../ui/bits'
import { Shelf, Stage } from '../ui/Tale'

const everyone: Scene = {
  place: 'meadow', time: 'night', say: '', do: '', tap: '',
  things: [
    { id: 'castle', art: 'castle', x: 52, s: 40, y: 3 }, { id: 'tobin', art: 'tobin', x: 13, s: 16 }, { id: 'mira', art: 'mira', x: 31, s: 17, m: 'yay' },
    { id: 'juno', art: 'juno', x: 71, s: 16 }, { id: 'alder', art: 'alder', x: 89, s: 16 }, { id: 'letter', art: 'letter', x: 50, s: 15, y: 1 },
  ],
}

export default function Home() {
  const p = useProgress()
  const next = stories.find((s) => !p.did.includes(`story/${s.slug}`)) ?? stories[0]
  const fresh = next === stories[0]
  useEffect(() => { document.title = 'Ten Hops: developer ideas, explained like you’re five' }, [])
  return (
    <main id="main">
      <div className="wrap front">
        <div>
          <h1>Learn it like you’re five. Then build it for real.</h1>
          <p>From SSH to system design: {stories.length} topics for developers, told as one story at a school of magic. Real code after every chapter.</p>
          <div className="front-go">
            <Link to={`/story/${next.slug}`} viewTransition className="btn hot big">{fresh ? 'Start the story' : `Continue: ${next.topic}`}</Link>
            <Link to="/me" viewTransition className="btn big">{p.asked.length ? 'My skills' : 'What do I already know?'}</Link>
          </div>
        </div>
        <div className="front-pic" role="img" aria-label="Four people in long cloaks in front of Moonwell, a castle with pointed towers, at night"><Stage scene={everyone} /></div>
      </div>
      <div className="wrap front-build"><Link to="/path" viewTransition className="tile c-sky"><h2>{p.path ? 'Go on with your backend path' : 'Want to be a backend developer?'}</h2><p>{p.path ? 'It knows what you have finished, and shows the next thing to do.' : 'Follow one clear path: topics, SQL, coding problems, and a real app in Python that you build on the way.'}</p><ArrowRight aria-hidden /></Link></div>
      <div className="wrap tale-all">
        {groups.map((g) => <section key={g.name}><h2>{g.name}</h2><p>{g.line}</p><Shelf slugs={g.slugs} /></section>)}
      </div>
    </main>
  )
}
