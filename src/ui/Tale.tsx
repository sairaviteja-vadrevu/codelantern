import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, RotateCcw, Volume2, VolumeX } from 'lucide-react'
import { stories, type Art, type Scene, type Story, type Thing } from '../data/stories'
import { markDid, useProgress } from '../store'
import { Jump, Link } from './bits'
import { Backdrop, Draw, tall, Waves } from './cast'
import './tale.css'

/** One painted page. Things keep their id between pages, so they travel to their new place. */
export function Stage({ scene, before, onTap }: { scene: Scene; before?: Scene; onTap?: (id: string) => void }) {
  const go = [scene.tap].flat()
  const time = scene.time ?? 'night'
  const back = ['frame', 'splash', 'tower', 'door', 'tree', 'rail', 'fork', 'castle', 'hatch', 'house', 'scales', 'shelf', 'hook', 'cell', 'wall']
  return (
    <div className="tale-stage">
      <div className={`tale-place ${scene.dark ? 'dark' : ''}`} key={`${scene.place}/${time}`}><Backdrop place={scene.place} time={time} /></div>
      {scene.things.map((t) => {
        const was = before?.things.find((b) => b.id === t.id)
        const hot = go.includes(t.id)
        const cls = `tale-body ${was && was.x !== t.x ? 'walk' : ''} ${hot && onTap ? 'glow' : ''} ${t.art === 'letter' ? 'float' : ''}`
        return (
          <div key={t.id} className={`tale-thing ${t.off && !(hot && onTap) ? 'off' : ''}`} style={{ '--x': t.x, '--y': t.y ?? 0, '--s': t.s, zIndex: back.includes(t.art) ? 0 : hot ? 3 : 1 } as React.CSSProperties}>
            {onTap && (hot || scene.oops?.[t.id])
              ? <button key={`${was?.x}`} type="button" className={cls} data-go={hot || undefined} aria-label={name(t)} onClick={() => onTap(t.id)}><Body t={t} /></button>
              : <span key={`${was?.x}`} className={cls} onClick={onTap && (() => onTap(t.id))}><Body t={t} /></span>}
          </div>
        )
      })}
      {scene.place === 'lake' && <Waves time={time} />}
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
  const beside = top > 40
  const right = who.x < 50
  // Stay inside the picture: a long bubble needs more room beside its middle than a short one
  const half = Math.min(27, 10 + words.length * 0.9)
  const at = Math.min(100 - half, Math.max(half, who.x))
  return beside
    ? <p className={`tale-talk beside ${right ? 'right' : 'left'}`} style={{ '--at': right ? who.x + who.s / 2 + 2 : 100 - who.x + who.s / 2 + 2, '--up': top - height * 0.45 } as React.CSSProperties}>{words}</p>
    : <p className="tale-talk" style={{ '--at': at, '--tail': who.x - at, '--up': top + 2 } as React.CSSProperties}>{words}</p>
}

const names: Partial<Record<Art, string>> = { mira: 'Mira', tobin: 'Tobin', juno: 'Juno', rafe: 'Rafe, in the dark cloak', alder: 'Professor Alder', hazel: 'Professor Hazel', linden: 'Professor Linden', orla: 'Orla the map keeper', button: 'Mr Button', grim: 'Sir Grim, a suit of armour', vera: 'Vera', nell: 'Nell', willa: 'Nell’s grandmother', paths: 'The corridors', lines: 'The lines', guest1: 'A visitor', guest2: 'A visitor', quill: 'Pen', long: 'The big book', tower: 'Star Tower', castle: 'Moonwell school', tome: 'Book', snap: 'Picture', card: 'Spell', cloak: 'Cloak for', gem: 'Crystal', strip: 'Part', chest: 'Box', cell: 'Room', block: 'Stone', wall: 'The wall', dots: 'Tiny dots', spoon: 'The golden spoon' }
const name = (t: Thing) => `${names[t.art] ?? t.art[0].toUpperCase() + t.art.slice(1)}${t.t ? ` ${t.t}` : t.hasT ? ` ${t.hasT}` : ''}${t.art === 'page' && !t.t ? `, number ${+t.id[1] + 1} in the row` : ''}`

/** How each voice sounds when read aloud: pitch, 1 is the storyteller. */
const pitch: Partial<Record<Art, number>> = { mira: 1.45, tobin: 1.25, juno: 1.6, rafe: 1.05, alder: 0.85, hazel: 1.2, orla: 0.75, button: 0.7, grim: 0.4, linden: 0.6, castle: 0.3, vera: 1.1, nell: 1.55, willa: 0.8 }

/** Reads one chapter: a picture, a line or two, and one thing to tap. */
export function Tale({ story, way }: { story: Story; /** where to go after it, when that is not the next chapter */ way?: { label: string; name: string; to: string; color: string } }) {
  const [i, setI] = useState(0)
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
  }, [i, end])
  useEffect(() => {
    if (!voice) return
    const who = scene.talk && scene.things.find((t) => t.id === scene.talk![0])
    const lines: [string, number][] = end ? [[story.then, 1]]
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
        <div><p className="tale-ch">Chapter {n + 1}</p><h2 className="tale-title">{story.title}</h2></div>
        <div className="tale-tools">
          {i > 0 && <button type="button" aria-label="Go back one page" onClick={() => go(i - 1)}><ArrowLeft /></button>}
          {'speechSynthesis' in window && <button type="button" aria-pressed={voice} aria-label="Read it to me" title="Read it to me" onClick={() => setVoice(!voice)}>{voice ? <Volume2 /> : <VolumeX />}</button>}
        </div>
      </div>
      {end ? (
        <div className="tale-end">
          <p className="tale-then" tabIndex={-1}>{story.then}</p>
          <div className="tale-next">
            <div className="tale-choose">
              <Jump className="btn hot big" to="real">Now see it for real</Jump>
              <button type="button" className="btn big" onClick={() => go(0)}><RotateCcw />Read it again</button>
            </div>
            {way ? <Link to={way.to} viewTransition className={`tale-card c-${way.color}`}><span>{way.name}<small>{way.label}</small></span></Link>
              : !last && <Link to={`/story/${next.slug}`} viewTransition className={`tale-card c-${next.color}`}><Cover story={next} /><span>Next: {next.title}<small>{next.topic}</small></span></Link>}
          </div>
        </div>
      ) : <>
        <div className={hint.n ? 'tale-nudge' : undefined} key={hint.n ? `n${hint.n}` : 'stage'}><Stage scene={scene} before={prev === undefined ? undefined : story.scenes[prev]} onTap={tap} /></div>
        <div className="tale-say" aria-live="polite">
          {hint.text ? <p key={`h${hint.n}`}>{hint.text}</p> : <p key={i}>{scene.say}{scene.talk && <span className="sr"> {names[scene.things.find((t) => t.id === scene.talk![0])!.art]} says: {scene.talk[1]}</span>}</p>}
          <p className="tale-do"><strong>{scene.do}</strong></p>
        </div>
        <div className="tale-dots" role="img" aria-label={`Page ${i + 1} of ${story.scenes.length}`}>{story.scenes.map((_, k) => <i key={k} className={k <= i ? 'full' : ''} />)}</div>
      </>}
    </section>
  )
}

export const Cover = ({ story }: { story: Story }) => <span className="tale-cover" aria-hidden><Stage scene={story.scenes[story.cover]} /></span>

/** Some topics, as pictures. */
export function Shelf({ slugs }: { slugs: string[] }) {
  const p = useProgress()
  return (
    <ol className="tale-shelf">
      {stories.map((s, i) => slugs.includes(s.slug) && (
        <li key={s.slug}><Link to={`/story/${s.slug}`} viewTransition className={`tale-card paint c-${s.color}`}>
          <Cover story={s} />
          <span>{i + 1}. {s.topic}<small>{s.ask}</small></span>
          {p.did.includes(`story/${s.slug}`) && <><span className="tale-star"><Draw art="spark" /></span><span className="sr">Finished</span></>}
        </Link></li>
      ))}
    </ol>
  )
}
