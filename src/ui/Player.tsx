import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from 'lucide-react'
import type { Demo, Frame } from '../data/algorithms'
import { setLang, useProgress } from '../store'
import { algoLangs, CopyBtn, paint } from './Code'
import { Seg, Switch } from './bits'

/** Steps through a real run of an algorithm, with the matching line of code lit up. */
export function Player({ demos }: { demos: Demo[] }) {
  const [id, setId] = useState(demos[0].id)
  const [run, setRun] = useState(0)
  const [guess, setGuess] = useState(false)
  const demo = demos.find((d) => d.id === id)!
  return (
    <div className="lab player">
      <Seg label="Kind" value={id} onChange={(v) => { setId(v); setRun(0) }} options={demos.map((d) => [d.id, d.tab])} />
      <p className="task-line">{demo.task}</p>
      <details className="more-about"><summary>Change the example</summary><div className="lab-row">
        <Seg label="Example" value={String(run)} onChange={(v) => setRun(Number(v))} options={demo.runs.map((r, i) => [String(i), r.label])} />
        <Switch on={guess} onChange={setGuess}>Let me guess the moves</Switch>
      </div></details>
      <Stage key={`${id}/${run}/${guess}`} frames={demo.runs[run].frames} demo={demo} guess={guess} />
    </div>
  )
}

function Stage({ frames: make, demo, guess }: { frames: () => Frame[]; demo: Demo; guess: boolean }) {
  const { lang } = useProgress()
  const file = lang === 'py' ? demo.py : demo.file
  const frames = useMemo(make, [make])
  const [i, setI] = useState(0)
  const [play, setPlay] = useState(false)
  const [wrong, setWrong] = useState<{ pick: number; why: string }>()
  const [score, setScore] = useState({ asked: 0, right: 0 })
  const f = frames[i]
  const last = i === frames.length - 1
  const lines = file.code.trimEnd().split('\n')
  const line = lines.findIndex((l) => l.includes(lang === 'py' ? demo.py.at[f.at] : f.at))
  const code = useRef<HTMLPreElement>(null)

  useEffect(() => {
    if (!play) return
    if (last) return setPlay(false)
    const t = setTimeout(() => setI(i + 1), 1700)
    return () => clearTimeout(t)
  }, [play, i, last])

  const move = (n: number) => { setPlay(false); setWrong(undefined); setI(Math.max(0, Math.min(frames.length - 1, n))) }
  const pick = (n: number) => {
    const ok = n === f.ask!.a
    // Only the first try at a question counts
    if (!wrong) setScore({ asked: score.asked + 1, right: score.right + Number(ok) })
    if (ok) move(i + 1)
    else setWrong({ pick: n, why: f.ask!.why })
  }
  const restart = () => { move(0); setScore({ asked: 0, right: 0 }) }
  const asking = guess && f.ask

  return (
    <>
      {/* `sum` is already a function in Python, so the code there says `total` */}
      <Cells f={lang === 'py' ? { ...f, vars: f.vars.map(([k, v]) => [k === 'sum' ? 'total' : k, v]) } : f} />
      <div className={`verdict ${last ? 'good' : ''}`} aria-live="polite">
        <p>{f.note}{last && guess && score.asked > 0 && ` You guessed ${score.right} of ${score.asked} right first time.`}</p>
      </div>
      {asking && (
        <div className="guess">
          <p><b>{f.ask!.q}</b> <span aria-live="polite">{wrong?.why}</span></p>
          <div className="lab-row">{f.ask!.options.map((o, n) => <button key={o} type="button" className={`btn ${wrong?.pick === n ? 'miss' : ''}`} onClick={() => pick(n)}>{o}</button>)}</div>
        </div>
      )}
      <div className="lab-row deck">
        <button type="button" className="btn icon" aria-label="Back one step" disabled={i === 0 || guess} onClick={() => move(i - 1)}><ArrowLeft /></button>
        {last ? <button type="button" className="btn hot" onClick={restart}><RotateCcw />Start again</button>
          : !asking && <button type="button" className="btn hot" onClick={() => move(i + 1)}>Next step<ArrowRight /></button>}
        {!guess && !last && <button type="button" className="btn" onClick={() => setPlay(!play)}>{play ? <><Pause />Pause</> : <><Play />Play</>}</button>}
        <span className="step-no">Step {i + 1} of {frames.length}</span>
      </div>
      <div className="code">
        <div className="code-top"><Seg label="Language" value={lang} onChange={setLang} options={algoLangs} /><CopyBtn text={file.code} what={file.name} /></div>
        <pre ref={code} tabIndex={0} aria-label={`Code: ${file.name}`}>{lines.map((l, n) => <span key={n} className={`ln ${n === line ? 'now' : ''}`}>{paint(l, file.name)}{'\n'}</span>)}</pre>
      </div>
    </>
  )
}

/** Where each place of a heap hangs. The two below number i are 2i + 1 and 2i + 2. */
const pyramid = (n: number, floors: number) => ({
  xy: Array.from({ length: n }, (_, i): [number, number] => { const d = Math.floor(Math.log2(i + 1)); return [((i + 1.5 - 2 ** d) / 2 ** d) * 100, ((d + 0.5) / floors) * 100] }),
  links: Array.from({ length: Math.max(0, n - 1) }, (_, i): [number, number] => [i >> 1, i + 1]),
})

function Cells({ f }: { f: Frame }) {
  const n = f.cells.length
  const has = (l: number[] | undefined, i: number) => l?.includes(i)
  const said = Object.entries(f.ptr).map(([k, v]) => `${k} at ${f.cells[v]}`).join(', ')
  const cls = (i: number) => `${has(f.bad, i) ? 'bad' : has(f.good, i) ? 'good' : has(f.on, i) ? 'on' : ''} ${has(f.out, i) ? 'out' : ''}`
  const inside = (i: number) => <>{f.tags && <small>{f.tags[i]}</small>}{f.cells[i]}</>
  const vars = <dl>{f.vars.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
  const spots = f.map ?? (f.tree ? pyramid(n, f.tree) : undefined)
  if (spots) return (
    <div className="strip" role="img" aria-label={f.map ? `Rooms ${f.cells.join(', ')}, with doors between them.` : `Heap: ${f.cells.join(', ')}`}>
      <div className={`spots ${f.tree ? 'tree' : ''}`}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>{spots.links.map(([a, b]) => <path key={`${a}-${b}`} d={`M${spots.xy[a]}L${spots.xy[b]}`} />)}</svg>
        {f.cells.map((_, i) => <i key={i} className={cls(i)} style={{ left: `${spots.xy[i][0]}%`, top: `${spots.xy[i][1]}%` }}>{inside(i)}</i>)}
      </div>
      {vars}
    </div>
  )
  if (f.cols) return (
    <div className="strip" role="img" aria-label={`Grid with ${f.cols} columns: ${f.cells.map((c) => c || 'empty').join(', ')}`}>
      <div className="squares" style={{ '--n': f.cols } as React.CSSProperties}>{f.cells.map((_, i) => <i key={i} className={cls(i)}>{inside(i)}</i>)}</div>
      {f.vars.length > 0 && vars}
    </div>
  )
  return (
    <div className="strip" style={{ '--n': n } as React.CSSProperties} role="img" aria-label={`List: ${f.cells.join(', ')}. ${said}`}>
      <div className="row">
        {f.win && <span className="win" style={{ left: `${(f.win[0] / n) * 100}%`, width: `${((f.win[1] - f.win[0] + 1) / n) * 100}%` }} />}
        {f.cells.map((_, i) => <i key={i} className={cls(i)}>{inside(i)}</i>)}
      </div>
      {Object.entries(f.ptr).map(([k, v]) => (
        <div className="ptr" key={k}><span className="arrow" style={{ left: `${((v + 0.5) / n) * 100}%` }} /><b style={{ left: `${(v / Math.max(1, n - 1)) * 100}%`, transform: `translateX(${(-v / Math.max(1, n - 1)) * 100}%)` }}>{k}</b></div>
      ))}
      {vars}
    </div>
  )
}
