import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router'
import { ArrowLeft, Check, ChevronDown } from 'lucide-react'
import type { Step } from '../data/project'
import { findStep, projects, type Project } from '../data/projects'
import { storyBySlug } from '../data/stories'
import { markDid, useProgress } from '../store'
import { Link, Rich, useGo } from '../ui/bits'
import { Code, CopyBtn } from '../ui/Code'
import { PathCrumb, useKeep, useStop } from '../ui/OnPath'
import { Stage } from '../ui/Tale'
import NotFound from './NotFound'
import '../ui/project.css'

const raw = import.meta.glob<string>('../../examples/{shortener,documents}/*/*', { query: '?raw', import: 'default', eager: true })
const shown: Record<string, string> = { dockerignore: '.dockerignore', 'env.example': '.env.example', 'deploy.yml': '.github/workflows/deploy.yml' }
const order = ['main.py', 'exam.py', 'model.py', 'worker.py', 'read.py', 'answers.py', 'library.py', 'embeddings.py', 'chunks.py', 'logins.py', 'db.py', 'cache.py', 'clicks.py', 'limits.py', 'schema.sql', 'exam.json', 'Dockerfile', 'compose.yaml', 'compose.online.yaml', 'Caddyfile']
const rank = (n: string) => (order.indexOf(n) + 1 || (n.startsWith('test_') ? 20 : 30))

/** The files of one step, each with the version the reader has from an earlier step */
function filesOf(p: Project, n: number) {
  const inStep = (i: number) => Object.entries(raw).filter(([path]) => path.includes(`/${p.folder}/${p.steps[i].dir}/`)).map(([path, code]) => ({ name: path.split('/').pop()!, code }))
  return inStep(n)
    .sort((a, b) => rank(a.name) - rank(b.name) || a.name.localeCompare(b.name))
    .map((f) => {
      let was: string | undefined
      for (let i = 0; i < n; i++) was = inStep(i).find((x) => x.name === f.name)?.code ?? was
      return { name: shown[f.name] ?? f.name, code: f.code, was }
    })
    .filter((f) => f.code !== f.was)
}

const done = (did: string[], s: Step) => did.includes(`project/${s.slug}`)

export default function ProjectPage() {
  const { step } = useParams()
  const { did } = useProgress()
  // Without a step, go to the next open one of that project
  const whole = step === undefined ? projects[0] : projects.find((p) => p.slug === step)
  const at = whole ? { p: whole, n: Math.max(0, whole.steps.findIndex((s) => !done(did, s))) } : findStep(step!)
  return at ? <Page key={at.p.steps[at.n].slug} {...at} intro={!!whole} /> : <NotFound />
}

function Page({ p, n, intro }: { p: Project; n: number; intro: boolean }) {
  const s = p.steps[n], last = n === p.steps.length - 1
  const { did } = useProgress()
  const go = useGo(), keep = useKeep(), at = useStop(), way = at?.here ? at : null
  const files = useMemo(() => filesOf(p, n), [p, n])
  useEffect(() => { document.title = `${s.name} | ${p.name} | Codelantern` }, [p, s])
  return (
    <div className="wrap learn">
      <Steps p={p} n={n} />
      <main id="main" className="project">
        <header className="learn-head">
          <PathCrumb />
          <p className="project-of">{n === 0 || intro ? `${p.build}. ` : ''}Step {n + 1} of {p.steps.length}</p>
          <h1>{s.name}</h1>
          {(n === 0 || intro) && <p className="learn-what">{p.line}</p>}
        </header>
        <figure className="project-pic"><span aria-hidden><Stage scene={s.scene} /></span><figcaption>{s.scene.say}<q>{s.scene.talk![1]}</q></figcaption></figure>
        <section>
          <h2>Why this step</h2>
          {s.why.map((x) => <p key={x}><Rich text={x} /></p>)}
          <p className="project-lessons">New to these ideas? {s.lessons.map((l) => <Link key={l} to={keep(`/story/${l}`)} viewTransition>{storyBySlug(l)!.topic}</Link>)}</p>
        </section>
        <section>
          <h2>Write the code</h2>
          <p>{n === 0 ? 'Save each file in your folder. Type them yourself if you can. You learn more that way.' : 'Coloured lines are new since the last step. The rest of your files stay as they are.'}</p>
          <div className="sheet"><Code files={files} /></div>
        </section>
        <section>
          <h2>Run it</h2>
          <ol className="setup sheet">{s.setup.map((x) => <li key={x.cmd}><div><code>{x.cmd}</code><p>{x.does}</p></div><CopyBtn text={x.cmd} /></li>)}</ol>
        </section>
        <section>
          <h2>See it work</h2>
          <p><Rich text={s.see.say} /></p>
          <div className="project-see sheet">{s.see.cmd && <div><code>{s.see.cmd}</code><CopyBtn text={s.see.cmd} /></div>}{s.see.out && <><p>You should see something like this:</p><pre tabIndex={0}>{s.see.out}</pre></>}</div>
        </section>
        <section>
          <h2>What to notice</h2>
          <ul className="notes">{s.notes.map((x) => <li key={x}><Rich text={x} /></li>)}</ul>
        </section>
        <section className="project-more">
          <details name="step" className="ask"><summary><span className="kind">On your own</span><h3><Rich text={s.own.say} /></h3><i aria-hidden /></summary><div className="reply"><p><b>A hint:</b> <Rich text={s.own.hint} /></p></div></details>
          <details name="step" className="ask"><summary><span className="kind">Interview</span><h3>{s.ask.q}</h3><i aria-hidden /></summary><div className="reply"><p><Rich text={s.ask.a} /></p></div></details>
        </section>
        {last && <section className="project-tell sheet">
          <h2>Now tell it</h2>
          <p>You have a real backend project. This is how it could sound in an interview. Use your own words, and only say what you did.</p>
          {p.tell.map((x) => <p key={x} className="project-line">{x}</p>)}
          <p><Link to="/me" viewTransition>Write your own version in My skills</Link></p>
        </section>}
        <div className="project-end">
          {way && <button type="button" className="btn hot big" onClick={() => { markDid('project', s.slug); go(way.to.to) }}>It works. Go on</button>}
          {way && <p>Next on my path: <b>{way.to.name}</b></p>}
          {!way && !last && <button type="button" className="btn hot big" onClick={() => { markDid('project', s.slug); go(`/project/${p.steps[n + 1].slug}`) }}>It works. Next step</button>}
          {!way && last && (done(did, s) ? <p role="status"><b>You built all of it.</b> Well done.</p> : <button type="button" className="btn hot big" onClick={() => markDid('project', s.slug)}>It works. I am done!</button>)}
          {!way && n > 0 && <Link to={`/project/${p.steps[n - 1].slug}`} viewTransition><ArrowLeft aria-hidden />{p.steps[n - 1].name}</Link>}
        </div>
      </main>
    </div>
  )
}

function Steps({ p, n }: { p: Project; n: number }) {
  const { did } = useProgress()
  const [open, setOpen] = useState(false)
  return (
    <nav className="menu" aria-label="Steps of the project">
      <button type="button" className="menu-open" aria-expanded={open} onClick={() => setOpen(!open)}>All {p.steps.length} steps<ChevronDown /></button>
      <div className={`menu-list ${open ? 'open' : ''}`}>
        <section>
          <h2>{p.name}</h2>
          <p className="menu-done">{p.steps.filter((s) => done(did, s)).length} of {p.steps.length} finished</p>
          <ol>{p.steps.map((s, i) => <li key={s.slug}><Link to={`/project/${s.slug}`} viewTransition aria-current={i === n ? 'page' : undefined}><span>{i + 1}. {s.name}</span>{done(did, s) && <Check aria-label="Finished" />}</Link></li>)}</ol>
        </section>
        {projects.filter((x) => x !== p).map((x) => <Link key={x.slug} to={x === projects[0] ? '/project' : `/project/${x.slug}`} viewTransition className="menu-project">The other project: {x.name}</Link>)}
      </div>
    </nav>
  )
}
