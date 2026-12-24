import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { groups, stories, storyBySlug } from '../data/stories'
import { useProgress } from '../store'
import { Link } from './bits'

/** Every topic, always beside the lesson. On a phone it folds away behind one button. */
export function Menu({ current }: { current: string }) {
  const p = useProgress()
  const [open, setOpen] = useState(false)
  const list = useRef<HTMLDivElement>(null)
  const done = stories.filter((s) => p.did.includes(`story/${s.slug}`)).length
  useEffect(() => {
    setOpen(false)
    // Only the menu scrolls, never the page
    const box = list.current!, on = box.querySelector<HTMLElement>('[aria-current]')
    if (on) box.scrollTop = on.offsetTop - box.clientHeight / 2
  }, [current])
  return (
    <nav className="menu" aria-label="All topics">
      <button type="button" className="menu-open" aria-expanded={open} onClick={() => setOpen(!open)}>All topics<ChevronDown /></button>
      <div className={`menu-list ${open ? 'open' : ''}`} ref={list}>
        <p className="menu-done">{done} of {stories.length} finished</p>
        <Link to="/project" viewTransition className="menu-project">Build a real app in Python</Link>
        {groups.map((g) => (
          <section key={g.name}>
            <h2>{g.name}</h2>
            <ul>{g.slugs.map((slug) => <li key={slug}><Link to={`/story/${slug}`} viewTransition aria-current={slug === current ? 'page' : undefined}>{storyBySlug(slug)!.topic}{p.did.includes(`story/${slug}`) && <Check aria-label="Finished" />}</Link></li>)}</ul>
          </section>
        ))}
      </div>
    </nav>
  )
}
