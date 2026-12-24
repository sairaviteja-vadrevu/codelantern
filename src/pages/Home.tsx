import { useEffect, useState } from 'react'
import { stories } from '../data/stories'
import { useProgress } from '../store'
import { Shelf, Tale } from '../ui/Tale'

export default function Home() {
  const p = useProgress()
  // Picked once, so finishing the story does not swap it for the next one.
  const [story] = useState(() => stories.find((s) => !p.did.includes(`story/${s.slug}`)) ?? stories[0])
  useEffect(() => { document.title = 'Ten Hops: developer ideas, explained like you’re five' }, [])
  return (
    <main id="main">
      <div className="wrap tale-home">
        <h1 className="tale-hello">Learn it like you’re five. Then build it for real.</h1>
        <p className="tale-sub">For developers. Hard ideas as one simple story, with the real code after every chapter.</p>
        <Tale story={story} title="h2" />
      </div>
      <div className="wrap tale-all">
        <h2>Book one: Nilo and the Island of Stories</h2>
        <Shelf book={1} />
        <h2>Book two: Nilo at the school of magic</h2>
        <Shelf book={2} />
      </div>
    </main>
  )
}
