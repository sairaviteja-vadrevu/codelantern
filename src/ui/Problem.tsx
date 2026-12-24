import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router'
import { Check, Play, RotateCcw } from 'lucide-react'
import { solution, type Problem } from '../data/algorithms'
import { markDid, saveCode, useProgress } from '../store'
import { Code } from './Code'
import { Rich } from './bits'
import type { Reply } from './runner.worker'

type Row = { ok: boolean; got: string; logs: string[] }
type Run = { state: 'idle' | 'running' | 'done'; rows: Row[]; stop?: string; at?: number; logs?: string[] }
const LIMIT = 3000
const show = (v: unknown) => JSON.stringify(v).replaceAll(',', ', ').replaceAll('"', "'")

export function ProblemCard({ p, slug }: { p: Problem; slug: string }) {
  const start = `function ${p.fn}(${p.params}) {\n  // Your code here\n}\n`
  const progress = useProgress()
  const code = progress.code[p.fn] ?? start
  const [run, setRun] = useState<Run>({ state: 'idle', rows: [] })
  const [hints, setHints] = useState(0)
  const { hash } = useLocation()
  const [open, setOpen] = useState(hash === `#${p.fn}`)
  useEffect(() => { if (hash === `#${p.fn}`) setOpen(true) }, [hash, p.fn])
  const worker = useRef<Worker>(null)
  const solved = progress.did.includes(`${slug}/${p.fn}`)
  const total = p.cases.length + (p.big ? 1 : 0)
  useEffect(() => () => worker.current?.terminate(), [])

  const edit = (v: string) => saveCode(p.fn, v === start ? undefined : v)
  const go = () => {
    worker.current?.terminate()
    const w = new Worker(new URL('./runner.worker.ts', import.meta.url), { type: 'module' })
    worker.current = w
    const rows: Row[] = []
    let timer = 0
    const end = (stop?: string, at?: number, logs?: string[]) => {
      clearTimeout(timer); w.terminate()
      if (worker.current !== w) return
      setRun({ state: 'done', rows: [...rows], stop, at, logs })
      if (!stop && rows.length === total && rows.every((r) => r.ok)) markDid(slug, p.fn)
    }
    const watch = () => {
      clearTimeout(timer)
      timer = window.setTimeout(() => end(rows.length === p.cases.length && p.big
        ? `Right on the small examples, but too slow for ${p.big.label}. Look for work you do more than once.`
        : 'No answer after 3 seconds. A loop may never end.', rows.length), LIMIT)
    }
    let stopped: [string?, number?, string[]?] = []
    w.onmessage = ({ data }: MessageEvent<Reply>) => {
      if (data.type === 'done') return end(...stopped)
      if (data.type === 'error') { stopped = [data.message, data.i, data.logs]; return }
      rows.push(data); watch()
    }
    w.onerror = () => end('The code could not be started. Try again.')
    setRun({ state: 'running', rows: [] })
    watch()
    w.postMessage({ code, fn: p.fn, cases: [...p.cases, ...(p.big ? [p.big.make()] : [])] })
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
          <ul className="egs">{p.cases.slice(0, 2).map((c, i) => <li key={i}><code>{p.fn}({c.args.map(show).join(', ')})</code><span>gives <code>{show(c.want)}</code></span></li>)}</ul>
          {hints > 0 && <ol className="hints" aria-live="polite">{p.hints.slice(0, hints).map((h, i) => <li key={h}><b>Hint {i + 1}.</b> <Rich text={h} /></li>)}</ol>}
          {hints < p.hints.length && <button type="button" className="btn small" onClick={() => setHints(hints + 1)}>{hints ? 'Another hint' : 'Give me a hint'}</button>}
        </div>
        <div className="desk">
          <div className="code">
            <div className="code-top"><label htmlFor={`e-${p.fn}`}><b>Your answer, in JavaScript</b></label>
              <button type="button" className="btn small" disabled={code === start} onClick={() => { edit(start); setRun({ state: 'idle', rows: [] }) }}><RotateCcw />Start over</button></div>
            <textarea id={`e-${p.fn}`} value={code} rows={Math.max(9, code.split('\n').length)} spellCheck={false} autoCapitalize="off" autoCorrect="off" autoComplete="off" wrap="off"
              onChange={(e) => edit(e.target.value)}
              onKeyDown={(e) => {
                const t = e.currentTarget
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); go(); return }
                if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
                // Keep the indent of this line, and add one after an opening bracket
                const line = code.slice(code.lastIndexOf('\n', t.selectionStart - 1) + 1, t.selectionStart)
                e.preventDefault()
                t.setRangeText(`\n${line.match(/^ */)![0]}${/[{([]\s*$/.test(line) ? '  ' : ''}`, t.selectionStart, t.selectionEnd, 'end')
                edit(t.value)
              }} />
          </div>
          <div className="lab-row">
            <button type="button" className="btn hot" onClick={go}><Play />Run it</button>
            <p className="tip">or press Ctrl or ⌘ and Enter</p>
          </div>
          <div aria-live="polite">
            {run.state === 'running' && <p className="result">Running…</p>}
            {run.state === 'done' && <div className={`result ${won ? 'good' : 'bad'}`}>
              {won ? <p><b>All {total} right.</b> {p.cost}</p>
                : run.stop ? <>
                  <p><b>{run.at !== undefined && run.at >= 0 && run.at < p.cases.length ? `Stopped on example ${run.at + 1}.` : 'Stopped.'}</b> {run.stop}</p>
                  {run.at !== undefined && run.at >= 0 && run.at < p.cases.length && <p><code>{p.fn}({p.cases[run.at].args.map(show).join(', ')})</code></p>}</>
                : <>
                  <p><b>{right} of {total} right.</b> This one is not:</p>
                  <dl><dt>Called</dt><dd><code>{miss < p.cases.length ? `${p.fn}(${p.cases[miss].args.map(show).join(', ')})` : p.big!.label}</code></dd>
                    <dt>Wanted</dt><dd><code>{miss < p.cases.length ? show(p.cases[miss].want) : 'a different answer'}</code></dd>
                    <dt>Got</dt><dd><code>{run.rows[miss].got}</code></dd></dl></>}
              {printed.length > 0 && <><p>Your code printed:</p><pre>{printed.join('\n')}</pre></>}
            </div>}
          </div>
          <details className="reveal"><summary>Show a solution</summary><Code files={[{ name: `${p.fn}.js`, code: solution(p.fn) }]} /><p>{p.cost}</p></details>
        </div>
      </div>}
    </details>
  )
}
