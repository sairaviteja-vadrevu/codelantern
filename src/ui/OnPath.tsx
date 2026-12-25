import { useLocation } from 'react-router'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { problems } from '../data/algorithms/problems'
import { fixes } from '../data/fixes'
import { allStops, count, enough, idOf, nextAfter, state, stopById, type Know, type Stop } from '../data/path'
import { findStep } from '../data/projects'
import { asks } from '../data/queries'
import { finished } from '../data/skills'
import { storyBySlug } from '../data/stories'
import { useProgress } from '../store'
import { Link } from './bits'

/** My path and Learn use the same pages. A page opened from My path has the stop in its address, as `?on=topic-git`,
    so it can lead to the next stop and not to the next chapter. It survives a reload, and Back works. */

export type Card = { kind: string; name: string; to: string; say: string; go: string; color: string }

const plain = (s: Stop, did: string[]): Card => {
  if ('topic' in s) { const t = storyBySlug(s.topic)!; return { kind: 'Learn', name: t.topic, to: `/story/${s.topic}`, say: t.why, go: 'Learn it', color: t.color } }
  if ('build' in s) { const { p, n } = findStep(s.build)!, b = p.steps[n]; return { kind: 'Build', name: b.name, to: `/project/${b.slug}`, say: `${p.name}, step ${n + 1}. ${b.why[0]}`, go: 'Build it', color: 'sky' } }
  if ('tell' in s) return { kind: 'Tell', name: 'Your work as a story', to: '/me#stories', say: 'Turn something you built into an interview answer. The link shortener is a good one.', go: 'Write it', color: 'pink' }
  if ('drill' in s) { const t = storyBySlug(s.drill)!; return { kind: 'Say it', name: `Questions about ${t.topic}`, to: `/interview?topic=${s.drill}`, say: `Answer out loud, then compare. Go on when you know ${enough} of them.`, go: 'Practise', color: 'yellow' } }
  if ('ask' in s) {
    const list = asks[s.ask].list, open = list.find((a) => !did.includes(`${s.ask}/${a.id}`)) ?? list[0]
    return { kind: 'Query', name: `${list.length} questions: ${storyBySlug(s.ask)!.topic}`, to: `/story/${s.ask}#${open.id}`, say: 'Write the queries yourself, and run them on the page.', go: 'Write queries', color: 'pink' }
  }
  if ('fix' in s) {
    const list = fixes[s.fix], open = list.find((x) => !did.includes(`${s.fix}/${x.fn}`)) ?? list[0]
    return { kind: 'Solve', name: list.map((x) => x.title).join(', '), to: `/story/${s.fix}#${open.fn}`, say: list.every((x) => x.given) ? 'Code with a real mistake in it. Find it, fix it, and run it on the page.' : 'Write the code in Python, and run it on the page.', go: 'Solve', color: 'orange' }
  }
  const list = s.fns.map((fn) => problems[s.solve].find((x) => x.fn === fn)!), open = list.find((x) => !did.includes(`${s.solve}/${x.fn}`)) ?? list[0]
  return { kind: 'Solve', name: list.map((x) => x.title.replace(/\.$/, '')).join(', '), to: `/algorithms/${s.solve}#${open.fn}`, say: `${list.length === 1 ? 'One coding problem' : `${list.length} coding problems`} about ${storyBySlug(s.solve)!.topic.toLowerCase()}. Try for 20 minutes before you open a hint.`, go: 'Solve', color: 'orange' }
}
const withStop = (to: string, id: string) => {
  const u = new URL(to, location.origin)
  u.searchParams.set('on', id)
  return u.pathname + u.search + u.hash
}
/** What a stop is called, and where it leads */
export const card = (s: Stop, did: string[]): Card => { const c = plain(s, did); return { ...c, to: withStop(c.to, idOf(s)) } }

export function useKnow(): Know {
  const p = useProgress()
  return { did: p.did, told: p.stories.filter(finished).length, asks: (slug) => asks[slug].list.map((a) => a.id), fixes: (slug) => fixes[slug].map((x) => x.fn) }
}

/** Keeps the reader on the path when a page links to something that belongs to the same stop */
export function useKeep() {
  const on = new URLSearchParams(useLocation().search).get('on')
  return (to: string) => (stopById(on) ? withStop(to, on!) : to)
}

/** The stop the reader is on, and where to go from here. Null for everybody who did not come from My path. */
export function useStop() {
  const know = useKnow(), { pathname, search } = useLocation(), q = new URLSearchParams(search)
  const stop = stopById(q.get('on'))
  if (!stop) return null
  const c = card(stop, know.did), own = new URL(c.to, location.origin)
  // A stop can link to other pages, such as the lesson behind a step of the project
  const here = own.pathname === pathname && own.searchParams.get('topic') === q.get('topic')
  const done = state(stop, know) !== 'open', next = nextAfter(stop, know), [have, of] = count(stop, know)
  const to = !here && !done ? { label: 'Back to', ...c }
    : next ? { label: 'Next on my path', ...card(next, know.did) }
    : { label: 'Next on my path', name: 'You walked all of it', to: '/path', color: 'lime' }
  const say = !here && !done ? `You came here from “${c.name}”.`
    : done ? 'This stop is finished.'
    : 'topic' in stop ? 'This stop is ticked off when you finish the story or the quiz.'
    : 'drill' in stop ? `You know ${have} of the ${of} answers you need for this stop.`
    : 'tell' in stop ? 'This stop is ticked off when one story has all its parts.'
    : 'build' in stop ? '' : `${have} of ${of} solved for this stop: ${c.name}`
  return { stop, n: allStops.indexOf(stop) + 1, here, done, to, say }
}

/** Where the reader is, at the top of a page */
export function PathCrumb() {
  const at = useStop()
  return at && <p className="path-crumb"><Link to="/path" viewTransition><ArrowLeft aria-hidden />My path, stop {at.n} of {allStops.length}</Link></p>
}

/** The way on, at the end of a page */
export function PathTurn() {
  const at = useStop()
  return at && (
    <div className="path-turn">
      {at.say && <p aria-live="polite">{at.say}</p>}
      <nav className="learn-turn" aria-label="My path">
        <Link to="/path" viewTransition><ArrowLeft aria-hidden /><span><small>See all of</small>My path</span></Link>
        <Link to={at.to.to} viewTransition className={`paint c-${at.to.color}`}><span><small>{at.to.label}</small>{at.to.name}</span><ArrowRight aria-hidden /></Link>
      </nav>
    </div>
  )
}
