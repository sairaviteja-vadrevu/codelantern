import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import type { Story } from '../data/stories'
import { extras } from '../data/build'
import { real } from '../data/real'
import { Link } from './bits'
import { Draw } from './cast'
import { Examples } from './Code'
import { Stage } from './Tale'

/** The same story again, with what really happens beside each picture. */
export function RealStory({ story }: { story: Story }) {
  const r = real[story.slug]
  const algo = story.deep?.startsWith('/algo')
  const extra = !story.deep && extras[story.slug]
  return (
    <div className="real">
      <ul className="real-who" aria-label="Who is who">
        {story.words.map((w) => <li key={w.here}><Draw art={w.art} m={w.m} t={w.t} /><p>{w.here}<b>{w.word}</b></p></li>)}
      </ul>
      <ol className="real-rows">
        {r.rows.map((row) => (
          <li key={row.scene}>
            <span className="tale-cover" aria-hidden><Stage scene={story.scenes[row.scene]} /></span>
            <div><p>{row.say}</p>{row.code && <figure><figcaption>{row.in}</figcaption><pre tabIndex={0}>{row.code}</pre></figure>}</div>
          </li>
        ))}
      </ol>
      <p className="real-keep"><b>Remember:</b> {r.keep}</p>
      <div className="real-try"><p><b>Try it.</b> {r.tryIt.say}</p>{r.tryIt.code && <Command text={r.tryIt.code} />}</div>
      {extra && <details className="real-build"><summary>Build it with full code</summary><Examples list={extra.examples} /></details>}
      <p className="real-more">
        {algo ? <><Link to={`${story.deep}#solve`} viewTransition>Solve the problems</Link><Link to={`${story.deep}#watch`} viewTransition>Watch the code run</Link></>
          : story.deep && <><Link to={`${story.deep}#code`} viewTransition>Build it with full code</Link><Link to={story.deep} viewTransition>Play with it</Link></>}
        <Link to={`/interview?topic=${story.slug}`} viewTransition>Practise the interview</Link>
      </p>
    </div>
  )
}

export function Command({ text }: { text: string }) {
  const [ok, setOk] = useState(false)
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1600) }, () => {})
  return <div className="real-cmd"><code>{text}</code>{!text.includes('...') && <button type="button" aria-label={ok ? 'Copied' : 'Copy the command'} onClick={copy}>{ok ? <Check /> : <Copy />}</button>}</div>
}
