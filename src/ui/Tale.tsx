import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react'
import { bookTwo, stories, type Art, type Scene, type Story, type Thing } from '../data/stories'
import { real } from '../data/real'
import { markDid, useProgress } from '../store'
import { Link } from './bits'
import { Backdrop, Draw, tall, Waves } from './cast'
import { RealStory } from './Real'
import './tale.css'

/** One painted page. Things keep their id between pages, so they travel to their new place. */
export function Stage({ scene, before, onTap }: { scene: Scene; before?: Scene; onTap?: (id: string) => void }) {
  const go = [scene.tap].flat()
  const time = scene.time ?? 'night'
  const back = ['frame', 'splash', 'tower', 'door', 'boat', 'isle', 'tree', 'rail', 'fork', 'castle', 'hatch']
  return (
    <div className="tale-stage">
      <div className="tale-place" key={`${scene.place}/${time}`}><Backdrop place={scene.place} time={time} /></div>
      {scene.things.map((t) => {
        const was = before?.things.find((b) => b.id === t.id)
        const hot = go.includes(t.id)
        const cls = `tale-body ${was && was.x !== t.x ? 'walk' : ''} ${hot && onTap ? 'glow' : ''} ${t.art === 'kiki' || t.art === 'wanda' || t.art === 'dot' ? 'float' : ''}`
        return (
          <div key={t.id} className={`tale-thing ${t.off && !(hot && onTap) ? 'off' : ''}`} style={{ '--x': t.x, '--y': t.y ?? 0, '--s': t.s, zIndex: back.includes(t.art) ? 0 : hot ? 3 : 1 } as React.CSSProperties}>
            {onTap && (hot || scene.oops?.[t.id])
              ? <button key={`${was?.x}`} type="button" className={cls} data-go={hot || undefined} aria-label={name(t)} onClick={() => onTap(t.id)}><Body t={t} /></button>
              : <span key={`${was?.x}`} className={cls} onClick={onTap && (() => onTap(t.id))}><Body t={t} /></span>}
          </div>
        )
      })}
      {scene.place === 'sea' && <Waves time={time} />}
      {onTap && scene.talk && <Bubble who={scene.things.find((t) => t.id === scene.talk![0])!} words={scene.talk[1]} />}
    </div>
  )
}

function Body({ t }: { t: Thing }) {
  return <>
    {t.has && <span className="tale-has"><Draw art={t.has} t={t.hasT} /></span>}
    <Draw art={t.art} m={t.m} t={t.t} />
  </>
}

/** Speech goes above the speaker, or beside it when there is no room above. */
function Bubble({ who, words }: { who: Thing; words: string }) {
  const height = who.s * tall(who.art) + (who.has ? who.s * 0.45 : 0)
  const top = (who.y ?? 0) + 7 + height
  const beside = top > 38
  const right = who.x < 50
  return beside
    ? <p className={`tale-talk beside ${right ? 'right' : 'left'}`} style={{ '--at': right ? who.x + who.s / 2 + 2 : 100 - who.x + who.s / 2 + 2, '--up': top - height * 0.45 } as React.CSSProperties}>{words}</p>
    : <p className="tale-talk" style={{ '--at': Math.min(74, Math.max(26, who.x)), '--tail': who.x - Math.min(74, Math.max(26, who.x)), '--up': top + 2 } as React.CSSProperties}>{words}</p>
}

const names: Partial<Record<Art, string>> = { nilo: 'Nilo the otter', moss: 'Moss the tortoise', fern: 'Fern the tortoise', sage: 'Sage the tortoise', kiki: 'Kiki the paper bird', rook: 'Rook the raven', wanda: 'Wanda the whale', clip: 'Clip the crab', sol: 'Sol the seal', pua: 'Pua the puffin', quill: 'Pen', chest: 'Box', long: 'The long story', tower: 'Lighthouse', bramble: 'Bramble the hedgehog', pico: 'Pico the mouse', ilva: 'Professor Ilva the heron', dot: 'Dot the moth', grum: 'Grum the stone toad', castle: 'Moonwell school', tome: 'Book', snap: 'Picture', card: 'Spell', cloak: 'Cloak for' }
const name = (t: Thing) => `${names[t.art] ?? t.art[0].toUpperCase() + t.art.slice(1)}${t.t ? ` ${t.t}` : t.hasT ? ` ${t.hasT}` : ''}${t.art === 'page' && !t.t ? `, number ${+t.id[1] + 1} in the row` : ''}`

/** How each voice sounds when read aloud: pitch, 1 is the storyteller. */
const pitch: Partial<Record<Art, number>> = { nilo: 1.5, kiki: 1.7, pua: 1.6, moss: 0.75, wanda: 0.5, rook: 0.65, clip: 1.3, sol: 0.9, fern: 0.9, dot: 1.7, bramble: 1.4, pico: 1.8, ilva: 1.1, grum: 0.4 }

/** Reads one chapter: a picture, a line or two, and one thing to tap. */
export function Tale({ story, title: Title = 'h1' }: { story: Story; title?: 'h1' | 'h2' }) {
  const skip = useLocation().hash === '#real'
  const [i, setI] = useState(skip ? story.scenes.length : 0)
  const [prev, setPrev] = useState<number>()
  const [hint, setHint] = useState<{ text?: string; n: number }>({ n: 0 })
  const [voice, setVoice] = useState(false)
  const box = useRef<HTMLElement>(null)
  const moved = useRef(false)
  const n = stories.indexOf(story)
  const end = i === story.scenes.length
  const scene = story.scenes[Math.min(i, story.scenes.length - 1)]
  const next = stories[(n + 1) % stories.length]
  const last = n === stories.length - 1

  const go = (to: number) => { moved.current = true; setPrev(i); setI(to); setHint({ n: 0 }) }
  const tap = (id: string) => {
    if ([scene.tap].flat().includes(id)) go(i + 1)
    else setHint((h) => ({ text: scene.oops?.[id], n: h.n + 1 }))
  }
  useEffect(() => { if (end) markDid('story', story.slug) }, [end, story.slug])
  // Keep the keyboard on the thing to press next.
  useEffect(() => {
    if (moved.current) box.current?.querySelector<HTMLElement>(end ? '.tale-then' : '[data-go]')?.focus({ preventScroll: true })
    if (moved.current && end) box.current?.scrollIntoView({ block: 'start' })
  }, [i, end])
  useEffect(() => {
    if (!voice) return
    const who = scene.talk && scene.things.find((t) => t.id === scene.talk![0])
    const lines: [string, number][] = end ? [['The same story, for real.', 1], [real[story.slug].keep, 1]]
      : hint.text ? [[hint.text, 1]]
      : [[scene.say, 1], ...(who ? [[scene.talk![1], pitch[who.art] ?? 1] as [string, number]] : []), [scene.do, 1]]
    for (const [text, p] of lines) {
      const u = new SpeechSynthesisUtterance(text)
      u.rate = 0.88
      u.pitch = p
      u.lang = 'en'
      speechSynthesis.speak(u)
    }
    return () => speechSynthesis.cancel()
  }, [voice, scene, end, hint, story])

  return (
    <section className={`tale paint c-${story.color}`} ref={box} aria-label={`Chapter ${n + 1}: ${story.title}`}>
      <div className="tale-top">
        <div><p className="tale-ch">Chapter {n + 1}: {story.topic}</p><Title className="tale-title">{story.title}</Title><p className="tale-q">{story.ask}</p></div>
        <div className="tale-tools">
          {i > 0 && <button type="button" aria-label="Go back one page" onClick={() => go(i - 1)}><ArrowLeft /></button>}
          {'speechSynthesis' in window && <button type="button" aria-pressed={voice} aria-label="Read it to me" title="Read it to me" onClick={() => setVoice(!voice)}>{voice ? <Volume2 /> : <VolumeX />}</button>}
        </div>
      </div>
      {end ? (
        <div className="tale-end">
          <h2 className="tale-then" tabIndex={-1}>The same story, for real</h2>
          <RealStory story={story} />
          <div className="tale-next">
            <p>{story.then}</p>
            <Link to={`/story/${next.slug}`} viewTransition className={`tale-card c-${next.color}`}><Cover story={next} /><span>{last ? 'Read it again from the start' : `Next: ${next.topic}`}<small>{next.ask}</small></span></Link>
          </div>
        </div>
      ) : <>
        <div className={hint.n ? 'tale-nudge' : undefined} key={hint.n ? `n${hint.n}` : 'stage'}><Stage scene={scene} before={prev === undefined ? undefined : story.scenes[prev]} onTap={tap} /></div>
        <div className="tale-say" aria-live="polite">
          {hint.text ? <p key={`h${hint.n}`}>{hint.text}</p> : <p key={i}>{scene.say}{scene.talk && <span className="sr"> {names[scene.things.find((t) => t.id === scene.talk![0])!.art]} says: {scene.talk[1]}</span>}</p>}
          <p className="tale-do"><strong>{scene.do}</strong></p>
        </div>
        <div className="tale-dots" role="img" aria-label={`Page ${i + 1} of ${story.scenes.length}`}>{story.scenes.map((_, k) => <i key={k} className={k <= i ? 'full' : ''} />)}</div>
        <button type="button" className="tale-skip" onClick={() => go(story.scenes.length)}>Skip to the real thing</button>
      </>}
    </section>
  )
}

export const Cover = ({ story }: { story: Story }) => <span className="tale-cover" aria-hidden><Stage scene={story.scenes[story.cover]} /></span>

/** The chapters of one book, as pictures. */
export function Shelf({ book }: { book: 1 | 2 }) {
  const p = useProgress()
  return (
    <ol className="tale-shelf">
      {stories.map((s, i) => (i < bookTwo) === (book === 1) && (
        <li key={s.slug}><Link to={`/story/${s.slug}`} viewTransition className={`tale-card paint c-${s.color}`}>
          <Cover story={s} />
          <span>{i + 1}. {s.topic}<small>{s.ask}</small></span>
          {p.did.includes(`story/${s.slug}`) && <><span className="tale-star"><Draw art="shell" /></span><span className="sr">Finished</span></>}
        </Link></li>
      ))}
    </ol>
  )
}
