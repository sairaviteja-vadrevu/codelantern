import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Check, Copy } from 'lucide-react'
import type { Story } from '../data/stories'
import { real } from '../data/real'
import { setLang, useProgress, type Lang } from '../store'
import { Rich, Seg } from './bits'
import { langs } from './Code'
import { Draw } from './cast'
import { Stage } from './Tale'

/** The same story again, with what really happens beside each picture. */
export function RealStory({ story }: { story: Story }) {
  const r = real[story.slug]
  const { lang } = useProgress()
  const py = lang === 'py'
  const tryIt = (py && r.tryIt.py) || r.tryIt
  return (
    <div className="real">
      <ul className="real-who" aria-label="Who is who">
        {story.words.map((w) => <li key={w.here}><Draw art={w.art} m={w.m} t={w.t} /><p>{w.here}<b>{w.word}</b></p></li>)}
      </ul>
      <ol className="real-rows">
        {r.rows.map((x) => (py && x.py ? { ...x, ...x.py } : x)).map((row) => (
          <li key={row.scene}>
            <span className="tale-cover" aria-hidden><Stage scene={story.scenes[row.scene]} /></span>
            <div><p><Rich text={row.say} /></p>{row.py && <LangSwitch lang={lang} />}{row.code && <figure><figcaption>{row.in}</figcaption><pre tabIndex={0}>{row.code}</pre></figure>}</div>
          </li>
        ))}
      </ol>
      <p className="real-keep"><b>Remember:</b> {r.keep}</p>
      <div className="real-try"><p><b>Try it.</b> {tryIt.say}</p>{r.tryIt.py && <LangSwitch lang={lang} />}{tryIt.code && <Command text={tryIt.code} />}</div>
    </div>
  )
}

/** Stands right on the code that it changes. Code further up changes too, so keep the switch where it was pressed. */
function LangSwitch({ lang }: { lang: Lang }) {
  const box = useRef<HTMLDivElement>(null)
  const pick = (l: Lang) => {
    const top = () => box.current!.getBoundingClientRect().top, was = top()
    flushSync(() => setLang(l))
    scrollBy({ top: top() - was, behavior: 'instant' })
  }
  return <div className="real-lang" ref={box}><Seg label="Language of the code" value={lang} onChange={pick} options={langs} /></div>
}

export function Command({ text }: { text: string }) {
  const [ok, setOk] = useState(false)
  const copy = () => navigator.clipboard?.writeText(text).then(() => { setOk(true); setTimeout(() => setOk(false), 1600) }, () => {})
  return <div className="real-cmd"><code>{text}</code>{!text.includes('...') && <button type="button" aria-label={ok ? 'Copied' : 'Copy the command'} onClick={copy}>{ok ? <Check /> : <Copy />}</button>}</div>
}
