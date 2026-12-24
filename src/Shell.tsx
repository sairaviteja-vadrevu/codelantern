import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { MotionConfig } from 'motion/react'
import { Moon, Search as SearchIcon, Sun } from 'lucide-react'
import { resetAll, useProgress } from './store'
import { Link } from './ui/bits'
import { Pip } from './ui/art'

// Search knows every lesson, so it is only fetched when somebody opens it
const Search = lazy(() => import('./ui/Search').then((m) => ({ default: m.Search })))

export default function Shell() {
  const [search, setSearch] = useState(false)
  const searched = useRef(false)
  searched.current ||= search
  const [theme, setTheme] = useState(document.documentElement.dataset.theme ?? 'day')
  const [sure, setSure] = useState(false)
  const p = useProgress()
  const any = Object.keys(p.seen).length + p.did.length + Object.keys(p.answers).length + Object.keys(p.code).length > 0

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', theme === 'night' ? '#17121f' : '#f3efff')
  }, [theme])
  const flip = () => {
    const t = theme === 'night' ? 'day' : 'night'
    setTheme(t)
    try { localStorage.setItem('ten-hops:theme', t) } catch { /* not remembered in private mode */ }
  }
  // Tell keyboard and screen reader users that the page changed. Switching patterns stays in the list.
  const path = useLocation().pathname
  const page = path.startsWith('/patterns') ? '/patterns' : path
  const deep = path !== '/' && !path.startsWith('/story')
  const shown = useRef(page)
  useEffect(() => {
    if (shown.current === page) return
    shown.current = page
    const h = document.querySelector<HTMLElement>('main h1')
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }) }
  }, [page])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = e.target instanceof Element && e.target.closest('input, textarea')
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) { e.preventDefault(); setSearch(true) }
    }
    const open = () => setSearch(true)
    addEventListener('keydown', key)
    addEventListener('ten-hops:search', open)
    return () => { removeEventListener('keydown', key); removeEventListener('ten-hops:search', open) }
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <a className="btn skip" href="#main">Skip to the content</a>
      <header className="top">
        <div className="wrap">
          <Link to="/" viewTransition className="brand"><Pip fill="var(--yellow)" />Ten Hops</Link>
          <nav aria-label="Main">
            <Link to="/" viewTransition aria-current={deep ? undefined : 'page'} className={deep ? '' : 'active'}>Learn</Link>
            <Link to="/deeper" viewTransition aria-current={deep ? 'page' : undefined} className={deep ? 'active' : ''}>Practice</Link>
          </nav>
          <div className="tools">
            <button type="button" className="btn" aria-label="Search" onClick={() => setSearch(true)}><SearchIcon /><span className="lbl">Search</span><kbd>/</kbd></button>
            <button type="button" className="btn icon" aria-label={theme === 'night' ? 'Switch to day colours' : 'Switch to night colours'} onClick={flip}>{theme === 'night' ? <Sun /> : <Moon />}</button>
          </div>
        </div>
      </header>
      <Outlet />
      <footer className="foot">
        <div className="wrap">
          <p>Your progress is saved in this browser and nowhere else.</p>
          {any && (sure
            ? <span className="lab-row"><button type="button" className="btn small" onClick={() => { resetAll(); setSure(false) }}>Yes, clear my progress and code</button><button type="button" className="btn small" onClick={() => setSure(false)}>Keep it</button></span>
            : <button type="button" className="btn small" onClick={() => setSure(true)}>Clear my progress</button>)}
        </div>
      </footer>
      {searched.current && <Suspense><Search open={search} onClose={() => setSearch(false)} /></Suspense>}
      <ScrollRestoration getKey={(l) => l.pathname.startsWith('/patterns') ? 'patterns' : l.key === 'default' ? l.pathname : l.key} />
    </MotionConfig>
  )
}
