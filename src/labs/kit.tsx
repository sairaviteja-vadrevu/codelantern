import { useEffect, useRef, useState, type ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { Pip } from '../ui/art'

/** The rule for every machine: one picture, one thing to press, one sentence about what happened. */
export type Mood = 'good' | 'bad' | ''
export const Say = ({ mood = '', b, children }: { mood?: Mood; b?: string; children?: ReactNode }) => (
  <p className={`verdict ${mood}`} aria-live="polite"><Pip mood={mood === 'bad' ? 'sad' : mood === 'good' ? 'yay' : 'ok'} /><span>{b && <b>{b} </b>}{children}</span></p>
)

export function Go({ busy, onClick, children }: { busy?: boolean; onClick: () => void; children: ReactNode }) {
  return <button type="button" className="btn hot big-go" aria-disabled={busy || undefined} onClick={() => !busy && onClick()}>{children}</button>
}

/** Runs one animation at a time, and stops when the machine goes away */
export function useRun() {
  const id = useRef(0)
  const [busy, setBusy] = useState(false)
  useEffect(() => () => { id.current++ }, [])
  const run = async (f: (live: () => boolean) => Promise<void>) => {
    const me = ++id.current
    setBusy(true)
    await f(() => me === id.current)
    if (me === id.current) setBusy(false)
  }
  return [busy, run] as const
}

/** One button that changes its label as the little story goes on */
export type Beat = [press: string, bold: string, text: string, mood?: Mood]
export function Beats({ start, beats, done, children }: { start: string; beats: Beat[]; done: () => void; children: (n: number) => ReactNode }) {
  const [n, setN] = useState(0)
  const now = beats[n - 1]
  const end = n === beats.length
  const go = () => {
    if (end) return setN(0)
    setN(n + 1)
    if (n + 1 === beats.length) done()
  }
  return (
    <div className="lab">
      {children(n)}
      <Say mood={now?.[3]} b={now?.[1]}>{now ? now[2] : start}</Say>
      <div className="lab-row"><Go onClick={go}>{end ? <><RotateCcw />Start again</> : beats[n][0]}</Go></div>
    </div>
  )
}

/** A few answers to choose from. Done when the good one is picked, or when all have been tried. */
export type Option = [label: string, bold: string, text: string, mood?: Mood]
export function Choose({ start, options, all, done, children }: { start: string; options: Option[]; all?: boolean; done: () => void; children?: (pick: number, tried: number[]) => ReactNode }) {
  const [pick, setPick] = useState(-1)
  const [tried, setTried] = useState<number[]>([])
  const now = options[pick]
  const choose = (i: number) => {
    const seen = [...new Set([...tried, i])]
    setPick(i); setTried(seen)
    if (all ? seen.length === options.length : options[i][3] === 'good') done()
  }
  return (
    <div className="lab">
      {children?.(pick, tried)}
      <div className="picks">{options.map(([l], i) => <button key={l} type="button" className="btn" aria-pressed={i === pick} onClick={() => choose(i)}>{l}</button>)}</div>
      <Say mood={now?.[3]} b={now?.[1]}>{now ? now[2] : start}</Say>
    </div>
  )
}

export function Bar({ name, v, show, bad }: { name: string; v: number; show: string; bad?: boolean }) {
  return <div className="m"><span>{name}</span><div className="bar"><i style={{ transform: `scaleX(${Math.min(1, v)})`, background: bad ? 'var(--bad)' : undefined }} /></div><output>{show}</output></div>
}
/** Machines side by side, each with a line about how it is doing */
export const Row = ({ children }: { children: ReactNode }) => <div className="board things">{children}</div>
export const One = ({ pic, name, note, on, bad }: { pic: ReactNode; name: string; note?: string; on?: boolean; bad?: boolean }) => (
  <div className={`one ${on ? 'on' : ''} ${bad ? 'bad' : ''}`}>{pic}<b>{name}</b>{note !== undefined && <span>{note}</span>}</div>
)
