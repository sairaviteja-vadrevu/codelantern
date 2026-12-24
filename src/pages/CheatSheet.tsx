import { useEffect } from 'react'
import { real } from '../data/real'
import { stories } from '../data/stories'
import { Link, Rich } from '../ui/bits'
import { Draw } from '../ui/cast'

export default function CheatSheet() {
  useEffect(() => { document.title = 'Cheat sheet | Codelantern' }, [])
  return (
    <main id="main" className="wrap cheat">
      <header><h1>Cheat sheet</h1><p>Every idea on one page. Read it before an interview, or print it.</p></header>
      <ul>
        {stories.map((s) => (
          <li key={s.slug} className="sheet">
            <h2><Link to={`/story/${s.slug}#real`} viewTransition>{s.topic}</Link></h2>
            <p className="cheat-keep">{real[s.slug].keep}</p>
            <dl>{s.words.map((w) => <div key={w.here}><Draw art={w.art} m={w.m} t={w.t} /><div><dt>{w.word}</dt><dd><Rich text={w.real} /></dd></div></div>)}</dl>
          </li>
        ))}
      </ul>
    </main>
  )
}
