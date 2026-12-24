import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { Check, Play, RotateCcw } from 'lucide-react'
import { pyName, solution, type Problem } from '../data/algorithms'
import { markDid, saveCode, useProgress } from '../store'
import { Code } from './Code'
import { Rich } from './bits'
import { start as startRun, warmUp } from './run'

type Row = { ok: boolean; got: string; logs: string[] }
type Run = { state: 'idle' | 'loading' | 'running' | 'done'; rows: Row[]; stop?: string; at?: number; logs?: string[] }
const LIMIT = 3000
const show = (v: unknown) => JSON.stringify(v).replaceAll(',', ', ').replaceAll('"', "'")

export function ProblemCard({ p, slug }: { p: Problem; slug: string }) {
  const progress = useProgress()
  const { lang } = progress
  const py = lang === 'py'
  const name = py ? pyName(p.fn) : p.fn
  const { hints: tips = p.hints, cost = p.cost } = (py && p.py) || {}
  const start = py ? `def ${name}(${p.params}):\n    # Your code here\n    pass\n` : `function ${name}(${p.params}) {\n  // Your code here\n}\n`
  const slot = py ? `${p.fn}.py` : p.fn
  const code = progress.code[slot] ?? start
  const [run, setRun] = useState<Run>({ state: 'idle', rows: [] })
  const [hints, setHints] = useState(0)
  const { hash } = useLocation()
  const [open, setOpen] = useState(hash === `#${p.fn}`)
  useEffect(() => { if (hash === `#${p.fn}`) setOpen(true) }, [hash, p.fn])
  const stop = useRef<() => void>(null)
  const solved = progress.did.includes(`${slug}/${p.fn}`)
  const total = p.cases.length + (p.big ? 1 : 0)
  // Another language is another answer, so an old result would be wrong
  useEffect(() => { setRun({ state: 'idle', rows: [] }); return () => stop.current?.() }, [lang])

  const edit = (v: string) => { if (py) warmUp(); saveCode(slot, v === start ? undefined : v) }
  const go = () => {
    stop.current?.()
    const rows: Row[] = []
    let timer = 0, over = false
    let stopped: [string?, number?, string[]?] = []
    const quit = () => { over = true; clearTimeout(timer); halt() }
    const end = (why?: string, at?: number, logs?: string[]) => {
      quit()
      setRun({ state: 'done', rows: [...rows], stop: why, at, logs })
      if (!why && rows.length === total && rows.every((r) => r.ok)) markDid(slug, p.fn)
    }
    const watch = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => end(rows.length === p.cases.length && p.big
        ? `Right on the small examples, but too slow for ${p.big.label}. Look for work you do more than once.`
        : 'No answer after 3 seconds. A loop may never end.', rows.length), LIMIT)
    }
    setRun({ state: 'loading', rows: [] })
    const halt = startRun(lang, { code, fn: name, cases: [...p.cases, ...(p.big ? [p.big.make()] : [])] }, (r) => {
      if (over) return
      if (r.type === 'missing') return end(py ? 'Python could not be loaded. Check your connection, then run it again.' : 'The code could not be started. Try again.')
      if (r.type === 'ready') { setRun({ state: 'running', rows: [] }); return watch() }
      if (r.type === 'done') return end(...stopped)
      if (r.type === 'error') { stopped = [r.message, r.i, r.logs]; return }
      rows.push(r); watch()
    })
    stop.current = quit
  }
  const right = run.rows.filter((r) => r.ok).length
  const won = run.state === 'done' && !run.stop && right === total
  // The first example that needs attention
  const miss = run.rows.findIndex((r) => !r.ok)
  const printed = won ? [] : run.stop ? run.logs ?? [] : run.rows[miss]?.logs ?? []

  return (
    <details className="ask prob sheet" id={p.fn} open={open} onToggle={(e) => setOpen(e.currentTarget.open)}>
      <summary><span className="kind">{p.level}</span><h3>{p.title}{solved && <span className="solved"><Check aria-hidden strokeWidth={4} />Solved</span>}</h3><i aria-hidden /></summary>
      {open && <div className="reply">
        <div className="task">
          {p.story.map((s) => <p key={s}><Rich text={s} /></p>)}
          <h4>For example</h4>
          <ul className="egs">{p.cases.slice(0, 2).map((c, i) => <li key={i}><code>{name}({c.args.map(show).join(', ')})</code><span>gives <code>{show(c.want)}</code></span></li>)}</ul>
          {hints > 0 && <ol className="hints" aria-live="polite">{tips.slice(0, hints).map((h, i) => <li key={h}><b>Hint {i + 1}.</b> <Rich text={h} /></li>)}</ol>}
          {hints < tips.length && <button type="button" className="btn small" onClick={() => setHints(hints + 1)}>{hints ? 'Another hint' : 'Give me a hint'}</button>}
        </div>
        <div className="desk">
          <div className="code">
            <div className="code-top"><label htmlFor={`e-${p.fn}`}><b>Your answer, in {py ? 'Python' : 'JavaScript'}</b></label>
              <button type="button" className="btn small" disabled={code === start} onClick={() => { edit(start); setRun({ state: 'idle', rows: [] }) }}><RotateCcw />Start over</button></div>
            <textarea id={`e-${p.fn}`} value={code} rows={Math.max(9, code.split('\n').length)} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" wrap="off"
              onChange={(e) => edit(e.target.value)}
              onKeyDown={(e) => {
                const t = e.currentTarget
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); go(); return }
                if (e.nativeEvent.isComposing) return
                const line = code.slice(code.lastIndexOf('\n', t.selectionStart - 1) + 1, t.selectionStart)
                // In Python, spaces at the start of a line mean something, so go back one whole step
                if (py && e.key === 'Backspace' && t.selectionStart === t.selectionEnd && line.length > 1 && !line.trim()) {
                  e.preventDefault()
                  t.setRangeText('', t.selectionStart - (line.length % 4 || 4), t.selectionStart, 'end')
                  return edit(t.value)
                }
                if (e.key !== 'Enter') return
                // Keep the indent of this line, and add one after an opening bracket or a colon
                e.preventDefault()
                t.setRangeText(`\n${line.match(/^ */)![0]}${(py ? /[{([:]\s*(#.*)?$/ : /[{([]\s*$/).test(line) ? (py ? '    ' : '  ') : ''}`, t.selectionStart, t.selectionEnd, 'end')
                edit(t.value)
              }} />
          </div>
          <div className="lab-row">
            <button type="button" className="btn hot" onClick={go}><Play />Run it</button>
            <p className="tip">or press Ctrl or ⌘ and Enter</p>
          </div>
          <div aria-live="polite">
            {run.state === 'loading' && <p className="result">Getting Python ready. The first time takes a few seconds.</p>}
            {run.state === 'running' && <p className="result">Running…</p>}
            {run.state === 'done' && <div className={`result ${won ? 'good' : 'bad'}`}>
              {won ? <p><b>All {total} right.</b> {cost}</p>
                : run.stop ? <>
                  <p><b>{run.at !== undefined && run.at >= 0 && run.at < p.cases.length ? `Stopped on example ${run.at + 1}.` : 'Stopped.'}</b> {run.stop}</p>
                  {run.at !== undefined && run.at >= 0 && run.at < p.cases.length && <p><code>{name}({p.cases[run.at].args.map(show).join(', ')})</code></p>}</>
                : <>
                  <p><b>{right} of {total} right.</b> This one is not:</p>
                  <dl><dt>Called</dt><dd><code>{miss < p.cases.length ? `${name}(${p.cases[miss].args.map(show).join(', ')})` : p.big!.label}</code></dd>
                    <dt>Wanted</dt><dd><code>{miss < p.cases.length ? show(p.cases[miss].want) : 'a different answer'}</code></dd>
                    <dt>Got</dt><dd><code>{run.rows[miss].got}</code></dd></dl>
                  {/^(None|undefined)$/.test(run.rows[miss].got) && <p>Your function gave nothing back. Is a <code>return</code> missing?</p>}</>}
              {printed.length > 0 && <><p>Your code printed:</p><pre>{printed.join('\n')}</pre></>}
            </div>}
          </div>
          <details className="reveal"><summary>Show a solution</summary><Code files={[{ name: `${name}.${lang}`, code: solution(`${name}.${lang}`) }]} /><p>{cost}</p></details>
        </div>
      </div>}
    </details>
  )
}
