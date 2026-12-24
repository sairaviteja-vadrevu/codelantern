import { useEffect, useState, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'
import type { Example, Interview } from '../data/build'
import { version } from '../data/build'
import { Rich, Seg } from './bits'

export function CopyBtn({ text, what }: { text: string; what?: string }) {
  const [s, setS] = useState<'Copy' | 'Copied' | 'Select it by hand'>('Copy')
  useEffect(() => { if (s !== 'Copy') { const t = setTimeout(() => setS('Copy'), 1800); return () => clearTimeout(t) } }, [s])
  return <button type="button" className="btn small" aria-label={`Copy: ${what ?? text}`} onClick={() => navigator.clipboard.writeText(text).then(() => setS('Copied'), () => setS('Select it by hand'))}>{s === 'Copied' ? <Check /> : <Copy />}<span aria-live="polite">{s}</span></button>
}

const words = (list: string) => new RegExp(String.raw`('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|` + '`[^`]*`' + String.raw`)|\b(${list})\b`)
const JS = words('import|from|export|default|const|let|new|async|await|function|return|if|else|for|of|while|do|try|catch|finally|throw|class|constructor|extends|this|null|undefined|true|false')
const SQL = words('CREATE|TABLE|INDEX|ON|PRIMARY|KEY|NOT|NULL|CHECK|GENERATED|ALWAYS|AS|IDENTITY|REFERENCES|SELECT|FROM|WHERE|EXISTS|ORDER|BY|DESC')
const OTHER = words('(?<=^ *)(?:FROM|WORKDIR|COPY|RUN|ENV|EXPOSE|USER|CMD|Host|server|upstream|location|set)')
const NOTE = { js: /\/\/[^\n]*/, sql: /--[^\n]*/, other: /(?<=^|\s)#[^\n]*/m }

/** Enough colour to read by. Not a full parser. */
export function paint(code: string, name: string) {
  const kind = /\.jsx?$/.test(name) ? 'js' : name.endsWith('.sql') ? 'sql' : 'other'
  const tokens = new RegExp(`(${NOTE[kind].source})|${{ js: JS, sql: SQL, other: OTHER }[kind].source}`, 'gm')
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

export function Code({ files }: { files: { name: string; code: string }[] }) {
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
      <pre tabIndex={0} aria-label={`Code: ${f.name}`}>{paint(f.code.trimEnd(), f.name)}</pre>
    </div>
  )
}

const names = new Intl.ListFormat('en-GB')

export function Examples({ list }: { list: Example[] }) {
  const [id, setId] = useState(list[0].id)
  const e = list.find((x) => x.id === id)!
  return (
    <div className="examples">
      <Seg label="Where to use it" value={id} onChange={setId} options={list.map((x) => [x.id, x.tab])} />
      <div className="sheet example" key={id}>
        <div className="about">
          <h3>{e.title}</h3>
          <p><Rich text={e.when} /></p>
          <h4>Set it up</h4>
          <ol className="setup">{e.setup.map((s) => <li key={s.cmd}><div><code>{s.cmd}</code><p>{s.does}</p></div><CopyBtn text={s.cmd} /></li>)}</ol>
          <h4>What to notice</h4>
          <ul className="notes">{e.notes.map((n) => <li key={n}><Rich text={n} /></li>)}</ul>
          <p className="oops"><strong>Easy mistake:</strong> <Rich text={e.mistake} /></p>
          <p className="tested">{e.packages.length > 0 && `Tested with ${names.format(e.packages.map(version))}. `}{e.check}</p>
        </div>
        <Code files={e.files} />
      </div>
    </div>
  )
}

export function InterviewSet({ list }: { list: Interview[] }) {
  return (
    <div className="asks">
      {list.map((x) => (
        <details key={x.q} className="ask">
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
