import { useEffect, useState, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'
import type { Example, Interview } from '../data/build'
import { version } from '../data/build'
import { setLang, useProgress, type Lang } from '../store'
import { Link, Rich, Seg } from './bits'
import { useKeep } from './OnPath'

export function CopyBtn({ text, what }: { text: string; what?: string }) {
  const [s, setS] = useState<'Copy' | 'Copied' | 'Select it by hand'>('Copy')
  useEffect(() => { if (s !== 'Copy') { const t = setTimeout(() => setS('Copy'), 1800); return () => clearTimeout(t) } }, [s])
  return <button type="button" className="btn small" aria-label={`Copy: ${what ?? text}`} onClick={() => navigator.clipboard.writeText(text).then(() => setS('Copied'), () => setS('Select it by hand'))}>{s === 'Copied' ? <Check /> : <Copy />}<span aria-live="polite">{s}</span></button>
}

const words = (list: string) => new RegExp(String.raw`('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|` + '`[^`]*`' + String.raw`)|\b(${list})\b`)
const JS = words('import|from|export|default|const|let|new|async|await|function|return|if|else|for|of|while|do|try|catch|finally|throw|class|constructor|extends|this|null|undefined|true|false')
const SQL = words('CREATE|TABLE|INDEX|ON|PRIMARY|KEY|NOT|NULL|CHECK|GENERATED|ALWAYS|AS|IDENTITY|REFERENCES|SELECT|FROM|WHERE|EXISTS|ORDER|BY|DESC|JOIN|LEFT|GROUP|HAVING|LIMIT|AND|OR|IS|IN|INSERT|INTO|VALUES|UPDATE|SET|DELETE|OVER|PARTITION|EXPLAIN|ANALYZE|BEGIN|COMMIT|ROLLBACK|WITH|DISTINCT|UNIQUE|INCLUDE|CONCURRENTLY|DROP')
const OTHER = words('(?<=^ *)(?:FROM|WORKDIR|COPY|RUN|ENV|EXPOSE|USER|CMD|Host|server|upstream|location|set)')
const PY = new RegExp(String.raw`('''[\s\S]*?'''|"""[\s\S]*?"""|[rbf]?'(?:[^'\\\n]|\\.)*'|[rbf]?"(?:[^"\\\n]|\\.)*")|\b(import|from|as|def|class|return|if|elif|else|for|in|while|break|continue|try|except|finally|raise|with|and|or|not|is|None|True|False|async|await|yield|lambda|assert|pass)\b|(?<=^ *)(@[\w.]+)`)
const NOTE = { js: /\/\/[^\n]*/, sql: /--[^\n]*/, py: /#[^\n]*/, other: /(?<=^|\s)#[^\n]*/m }

/** Enough colour to read by. Not a full parser. */
export function paint(code: string, name: string) {
  const kind = /\.jsx?$/.test(name) ? 'js' : name.endsWith('.py') ? 'py' : name.endsWith('.sql') ? 'sql' : 'other'
  const tokens = new RegExp(`(${NOTE[kind].source})|${{ js: JS, py: PY, sql: SQL, other: OTHER }[kind].source}`, 'gm')
  const out: ReactNode[] = []
  let at = 0
  for (const m of code.matchAll(tokens)) {
    out.push(code.slice(at, m.index))
    out.push(<span key={m.index} className={m[1] ? 'note' : m[2] ? 'str' : 'key'}>{m[0]}</span>)
    at = m.index + m[0].length
  }
  out.push(code.slice(at))
  return out
}

/** Line numbers in `now` that were not in `was` (longest common subsequence) */
export function newLines(was: string, now: string) {
  const a = was.trimEnd().split('\n'), b = now.trimEnd().split('\n')
  const t = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1])
  const out: number[] = []
  let i = 0
  for (let j = 0; j < b.length; j++) {
    while (i < a.length && a[i] !== b[j] && t[i + 1][j] >= t[i][j + 1]) i++
    if (i < a.length && a[i] === b[j]) i++
    else if (b[j].trim()) out.push(j)
  }
  return out
}

/** `was` is the version from before. Lines that are new since then get a colour. */
export function Code({ files }: { files: { name: string; code: string; was?: string }[] }) {
  const [i, setI] = useState(0)
  const f = files[i]
  return (
    <div className="code">
      <div className="code-top">
        {files.length > 1
          ? <Seg label="File" value={f.name} onChange={(n) => setI(files.findIndex((x) => x.name === n))} options={files.map((x) => [x.name, x.name])} />
          : <b>{f.name}</b>}
        <CopyBtn text={f.code} what={f.name} />
      </div>
      <pre tabIndex={0} aria-label={`Code: ${f.name}`} key={f.name}>{f.was === undefined ? paint(f.code.trimEnd(), f.name) : <span className="code-diff">{newLines(f.was, f.code).map((n) => <i key={n} aria-hidden style={{ top: `${n * 1.7}em` }} />)}<span>{paint(f.code.trimEnd(), f.name)}</span></span>}</pre>
    </div>
  )
}

export const langs: [Lang, string][] = [['py', 'Python'], ['js', 'Node.js']]
/** The same choice, where the JavaScript is not on a server */
export const algoLangs: [Lang, string][] = [['py', 'Python'], ['js', 'JavaScript']]
const names = new Intl.ListFormat('en-GB')

export function Examples({ list: all }: { list: Example[] }) {
  // The backend comes first, whatever order a lesson was written in
  const list = [...all].sort((a, b) => +(b.tab === 'Backend') - +(a.tab === 'Backend'))
  const [id, setId] = useState(list[0].id)
  const { lang } = useProgress(), keep = useKeep()
  const base = list.find((x) => x.id === id)!
  const py = lang === 'py' && base.py
  const e = py ? { ...base, ...py } : base
  return (
    <div className="examples">
      <div className="pick">
        <Seg label="Where to use it" value={id} onChange={setId} options={list.map((x) => [x.id, x.tab])} />
        {base.py && <Seg label="Backend language" value={lang} onChange={setLang} options={langs} />}
      </div>
      <div className="sheet example" key={id + (py ? 'py' : '')}>
        <div className="about">
          <h3>{e.title}</h3>
          <p><Rich text={e.when} /></p>
          <h4>Set it up</h4>
          <ol className="setup">{e.setup.map((s) => <li key={s.cmd}><div><code>{s.cmd}</code><p>{s.does}</p></div><CopyBtn text={s.cmd} /></li>)}</ol>
          <h4>What to notice</h4>
          <ul className="notes">{e.notes.map((n) => <li key={n}><Rich text={n} /></li>)}</ul>
          <p className="oops"><strong>Easy mistake:</strong> <Rich text={e.mistake} /></p>
          <p className="tested">{e.packages.length > 0 && `Tested with ${names.format(e.packages.map((p) => version(p, e.only ?? (py && py.packages ? 'py' : 'js'))))}. `}{e.check}</p>
          {e.more && <p className="about-more"><Link className="btn hot" to={keep(e.more.to)} viewTransition>{e.more.label}</Link></p>}
        </div>
        <Code files={e.files} />
      </div>
    </div>
  )
}

export const inLang = (x: Interview, lang: Lang) => (lang === 'py' && x.py ? { ...x, ...x.py } : x)

export function InterviewSet({ list }: { list: Interview[] }) {
  const { lang } = useProgress()
  return (
    <div className="asks">
      {list.map((q) => inLang(q, lang)).map((x) => (
        <details key={x.q} name="questions" className="ask">
          <summary><span className="kind">{x.kind}</span><h3>{x.q}</h3><i aria-hidden /></summary>
          <div className="reply">
            <div className="strong">
              <h4>A strong answer</h4>
              {x.answer.map((a) => <p key={a}><Rich text={a} /></p>)}
              {x.code && <Code files={[x.code]} />}
            </div>
            <dl>
              <div><dt>What they are checking</dt><dd><Rich text={x.checking} /></dd></div>
              <div><dt>Where people slip</dt><dd><Rich text={x.trap} /></dd></div>
              <div><dt>Likely follow-up</dt><dd><Rich text={x.next} /></dd></div>
            </dl>
          </div>
        </details>
      ))}
    </div>
  )
}
