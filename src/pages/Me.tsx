import { useEffect, useId, useRef, useState } from 'react'
import { useSearchParams } from 'react-router'
import { ArrowRight, Check } from 'lucide-react'
import { advice, finished, intro, level, nextUp, parts, shows, skillGroups, skills, type Level, type WorkStory } from '../data/skills'
import { storyBySlug } from '../data/stories'
import { backup, day, read, restore, type Progress, dropStory, markAsked, saveStory, setCan, useProgress } from '../store'
import { Link, Rich } from '../ui/bits'
import { CopyBtn } from '../ui/Code'
import { PathCrumb, PathTurn, useKeep } from '../ui/OnPath'

/** Moves between the views of this page, and stays on My path if the reader came from there */
function useMe() {
  const [params, set] = useSearchParams(), on = params.get('on')
  return (to: Record<string, string>, how?: { replace: boolean }) => set(on ? { ...to, on } : to, how)
}

const hasLesson = (slug: string) => !!storyBySlug(slug)
const names: Record<Level, string> = { strong: 'Strong', some: 'Started', new: 'New to me' }
const newId = () => Date.now().toString(36)
const written = (s: WorkStory) => parts.some((p) => s[p.key].trim())

function Star({ level: l }: { level: Level }) {
  const id = useId(), d = 'M12 2.2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.4l-6.1 3.4 1.4-6.8L2.2 9.3l6.9-.8z'
  return (
    <svg viewBox="0 0 24 24" className={`star ${l}`} aria-hidden>
      <clipPath id={id}><path d="M0 0h12v24H0z" /></clipPath>
      {l !== 'new' && <path d={d} fill="var(--yellow)" clipPath={l === 'some' ? `url(#${id})` : undefined} />}
      <path d={d} fill="none" stroke={l === 'new' ? '#c3caf5' : 'var(--yellow)'} strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  )
}

/** Moves the focus to the new question, so keyboard and screen reader users do not lose their place */
function useFocus(key: string) {
  const ref = useRef<HTMLHeadingElement>(null), first = useRef(key)
  useEffect(() => { if (first.current !== key) { first.current = ''; ref.current?.focus({ preventScroll: true }) } }, [key])
  return ref
}

function Ask({ slug }: { slug: string }) {
  const p = useProgress(), go = useMe(), keep = useKeep(), h = useFocus(slug)
  const i = skills.findIndex((s) => s.slug === slug), skill = skills[i]
  const group = skillGroups.find((g) => g.skills.includes(skill))!
  const open = (s: { slug: string }) => s.slug !== slug && !p.asked.includes(s.slug)
  const next = skills.slice(i + 1).find(open) ?? skills.find(open)
  const any = [0, 1, 2].some((n) => p.can.includes(`${slug}/${n}`))
  const done = skills.filter((s) => p.asked.includes(s.slug)).length
  return (
    <section className="me-ask sheet">
      <div className="me-bar" role="progressbar" aria-label="Skills checked" aria-valuenow={done} aria-valuemin={0} aria-valuemax={skills.length}><i style={{ width: `${(done / skills.length) * 100}%` }} /></div>
      <p>{group.name}, {i + 1} of {skills.length}</p>
      <h1 ref={h} tabIndex={-1}>{skill.name}</h1>
      <p>Tap what is true today.</p>
      <div className="me-can">
        {skill.can.map((c, n) => {
          const on = p.can.includes(`${slug}/${n}`)
          return <button key={c} type="button" aria-pressed={on} onClick={() => setCan(`${slug}/${n}`, !on)}><i>{on && <Check strokeWidth={3.5} />}</i><span><Rich text={c} /></span></button>
        })}
      </div>
      <div className="me-go">
        <button type="button" className="btn hot big" onClick={() => { markAsked(slug); go(next ? { check: next.slug } : {}) }}>{!next ? 'Show my sky' : any ? 'Next' : 'None of these yet'}</button>
        <Link to={keep('/me')}>Stop here for now</Link>
      </div>
    </section>
  )
}

function Tell({ story, part }: { story: WorkStory; part: number }) {
  const go = useMe(), keep = useKeep(), h = useFocus(String(part)), q = parts[part], last = part === parts.length - 1
  return (
    <form className="me-ask sheet" onSubmit={(e) => { e.preventDefault(); go(last || finished(story) ? { story: story.id } : { story: story.id, part: String(part + 2) }) }}>
      <div className="me-bar" role="progressbar" aria-label="Parts of the story" aria-valuenow={part + 1} aria-valuemin={0} aria-valuemax={4}><i style={{ width: `${(part + 1) * 25}%` }} /></div>
      <p>Your work, part {part + 1} of 4</p>
      <h1 ref={h} tabIndex={-1}><label htmlFor="tell">{q.ask}</label></h1>
      <p id="tell-help">{q.help}</p>
      <textarea id="tell" className="field" rows={5} key={q.key} aria-describedby="tell-help tell-example" value={story[q.key]} onChange={(e) => saveStory({ ...story, [q.key]: e.target.value })} />
      <p id="tell-example" className="me-example"><b>For example:</b> {q.example}</p>
      <div className="me-go">
        <button type="submit" className="btn hot big" disabled={!story[q.key].trim()}>{last || finished(story) ? 'Read my story' : 'Next'}</button>
        <Link to={keep('/me#stories')}>Finish it later</Link>
      </div>
    </form>
  )
}

function Told({ story }: { story: WorkStory }) {
  const p = useProgress(), go = useMe(), keep = useKeep(), h = useFocus('told'), [sure, setSure] = useState(false)
  const text = parts.map((q) => story[q.key].trim()).join('\n\n')
  const secs = Math.max(10, Math.round(text.split(/\s+/).length / 2.3 / 10) * 10)
  const found = shows(story), tips = advice(story), fresh = found.filter((s) => !p.can.includes(`${s.slug}/0`))
  useEffect(() => { h.current?.focus({ preventScroll: true }) }, [h])
  return (
    <article className="me-ask sheet">
      <h1 ref={h} tabIndex={-1}>Your story</h1>
      <p>About {secs < 60 ? `${secs} seconds` : `${Math.round(secs / 30) / 2} minutes`.replace(/^1 minutes/, '1 minute')} out loud. It answers “Tell me about something you are proud of” and “Tell me about a hard problem”.</p>
      <dl className="me-story">{parts.map((q, n) => <div key={q.key}><dt>{q.ask}</dt><dd>{story[q.key]}</dd><dd><Link to={keep(`/me?story=${story.id}&part=${n + 1}`)} aria-label={`Change: ${q.ask}`}>Change</Link></dd></div>)}</dl>
      {tips.length > 0 && <div className="me-note c-yellow"><h2>Make it stronger</h2><ul>{tips.map((t) => <li key={t}>{t}</li>)}</ul></div>}
      <div className="me-note c-lime">
        <h2>{found.length ? 'What this story shows' : 'No skills found yet'}</h2>
        {found.length ? <>
          <p>We looked for words you used. Be ready for a question about each of these:</p>
          <ul>{found.map((s) => <li key={s.slug}>{hasLesson(s.slug) ? <Link to={`/story/${s.slug}`}>{s.name}</Link> : s.name}</li>)}</ul>
          {fresh.length > 0 && <button type="button" className="btn" onClick={() => fresh.forEach((s) => { setCan(`${s.slug}/0`, true); markAsked(s.slug) })}>Add {fresh.length === 1 ? 'it' : `${fresh.length} of them`} to my sky</button>}
        </> : <p>Name the tools and ideas you used, such as “cache”, “API” or “tests”.</p>}
      </div>
      <div className="me-go">
        <CopyBtn text={text} what="your story" />
        <Link to={keep('/me#stories')}>Back to my skills</Link>
        {sure ? <button type="button" className="btn small" onClick={() => { dropStory(story.id); go({}, { replace: true }) }}>Yes, delete it</button> : <button type="button" className="btn small" onClick={() => setSure(true)}>Delete</button>}
      </div>
    </article>
  )
}

function Sky() {
  const p = useProgress(), go = useMe(), keep = useKeep()
  const begun = p.asked.length > 0
  const first = skills.find((s) => !p.asked.includes(s.slug))
  const at = (l: Level) => skills.filter((s) => level(p.can, s.slug) === l)
  const next = nextUp(p.can, hasLesson), prove = at('strong').find((s) => hasLesson(s.slug)), words = intro(p.can, hasLesson)
  const told = p.stories.filter(written)
  return (
    <>
      <header>
        <h1>{begun ? 'What you already know' : 'What do you already know?'}</h1>
        <p>{begun ? 'Every star is a skill. Tap one to change it.' : `More than you think. Go through ${skills.length} skills and tap what you have really done. It takes about five minutes.`}</p>
        {first && <button type="button" className="btn hot big" onClick={() => go({ check: first.slug })}>{begun ? `Go on: ${skills.length - p.asked.length} left` : 'Start'}</button>}
      </header>
      <section className="me-sky" aria-label="Your sky of skills">
        <ul className="me-key">{(['strong', 'some', 'new'] as const).map((l) => <li key={l}><Star level={l} />{names[l]}{begun && `: ${at(l).length}`}</li>)}</ul>
        <div>
          {skillGroups.map((g) => (
            <section key={g.name}>
              <h2>{g.name}</h2>
              <ul>{g.skills.map((s) => { const l = level(p.can, s.slug); return <li key={s.slug}><Link to={keep(`/me?check=${s.slug}`)} aria-label={`${s.name}: ${names[l]}. Change`}><Star level={l} />{s.name}</Link></li> })}</ul>
            </section>
          ))}
        </div>
        <p>A star is bright when you can explain it and build it. Using it is a good start.</p>
      </section>
      {begun && (
        <section>
          <h2>{next.length ? 'Learn these next' : 'Every topic here is bright'}</h2>
          {next.length > 0 && <>
            <p>{level(p.can, next[0].slug) === 'some' ? 'You have already started, so these are the quickest to finish.' : 'These come first in the course.'}</p>
            <ol className="me-next">{next.map((s) => <li key={s.slug} className={`c-${storyBySlug(s.slug)!.color}`}><Link to={`/story/${s.slug}`} viewTransition><b>{s.name}</b><span>{s.can.map((c, n) => [c, n] as const).find(([, n]) => n > 0 && !p.can.includes(`${s.slug}/${n}`))?.[0].replace(/^I can (.)/, (_, c: string) => 'Learn to ' + c).replace(/`/g, '')}</span><ArrowRight aria-hidden /></Link></li>)}</ol>
          </>}
          {prove && <p>Sure about {prove.name}? <Link to={`/interview?topic=${prove.slug}`}>Prove it with interview questions</Link></p>}
        </section>
      )}
      {begun && words && (
        <section className="me-note c-pink">
          <h2>Say this when they ask about you</h2>
          <p className="me-words">{words}</p>
          <p>Say what you do now first, and for how long. Then this, in your own words.</p>
          <CopyBtn text={words} what="your introduction" />
        </section>
      )}
      <section id="stories">
        <h2>Tell your work as a story</h2>
        <p>Four short questions turn something you built into an interview answer, and show the skills hiding in it.</p>
        {told.length > 0 && <ul className="me-told">{told.map((s) => <li key={s.id}><Link to={keep(finished(s) ? `/me?story=${s.id}` : `/me?story=${s.id}&part=${parts.findIndex((q) => !s[q.key].trim()) + 1}`)}><b>{s.made.trim() || 'A story without a start'}</b><span>{finished(s) ? 'Ready to tell' : 'Not finished yet'}</span></Link></li>)}</ul>}
        <button type="button" className="btn big" onClick={() => go({ story: newId(), part: '1' })}>{told.length ? 'Tell another one' : 'Tell my first story'}</button>
        {told.length < 3 && <p>Three good stories are enough for most interviews.</p>}
      </section>
      <Backup />
    </>
  )
}

/** Everything is kept in one browser, so the reader can take a copy along */
function Backup() {
  const [found, setFound] = useState<Progress | null>(null), [note, setNote] = useState('')
  const save = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([backup()], { type: 'application/json' }))
    a.download = `codelantern-${day()}.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    setNote('Downloaded. Keep the file somewhere safe.')
  }
  const open = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const p = read(await file.text().catch(() => null))
    setFound(p)
    setNote(p ? '' : 'This is not a Codelantern backup. Nothing has changed.')
  }
  const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
  return (
    <section id="backup">
      <h2>Keep a copy</h2>
      <p>Your skills, stories, answers and code live only in this browser. Download them to keep them, or to move to another computer.</p>
      <div className="me-go">
        <button type="button" className="btn big" onClick={save}>Download a backup</button>
        <label className="btn big">Open a backup<input type="file" accept=".json,application/json" className="sr" onChange={open} /></label>
      </div>
      {found && <div className="me-note c-yellow">
        <p>This backup has {count(found.did.filter((d) => d.startsWith('story/')).length, 'finished topic')}, {count(found.asked.length, 'checked skill')} and {found.stories.length} work {found.stories.length === 1 ? 'story' : 'stories'}. It replaces everything that is here now.</p>
        <div className="me-go"><button type="button" className="btn" onClick={() => { restore(found); setFound(null); setNote('Done. Your progress is back.') }}>Replace with this backup</button><button type="button" className="btn" onClick={() => setFound(null)}>Cancel</button></div>
      </div>}
      <p role="status">{note}</p>
    </section>
  )
}

/** The skills check: what you know, what to learn next, and how to talk about it */
export default function Me() {
  const [params] = useSearchParams(), p = useProgress()
  const check = skills.find((s) => s.slug === params.get('check')), id = params.get('story')
  const part = Number(params.get('part')) - 1
  const story = id ? p.stories.find((s) => s.id === id) ?? { id, made: '', hard: '', did: '', changed: '' } : null
  useEffect(() => { document.title = 'My skills | Codelantern' }, [])
  return (
    <main id="main" className="wrap me">
      <PathCrumb />
      {check ? <Ask slug={check.slug} /> : story && parts[part] ? <Tell story={story} part={part} /> : story && written(story) ? <Told story={story} /> : <Sky />}
      <PathTurn />
    </main>
  )
}
