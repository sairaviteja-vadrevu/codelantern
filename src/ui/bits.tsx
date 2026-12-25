import { Fragment, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'

/** Tiny markup used in lesson copy: **bold** and `code`. */
export function Rich({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((s, i) =>
        s.startsWith('**') ? <strong key={i}>{s.slice(2, -2)}</strong>
        : s.startsWith('`') ? <code key={i}>{s.slice(1, -1)}</code>
        : <Fragment key={i}>{s}</Fragment>,
      )}
    </>
  )
}

export function Seg<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: [T, string][] }) {
  return (
    <div className="seg" role="group" aria-label={label}>
      {options.map(([v, l]) => (
        <button key={v} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{l}</button>
      ))}
    </div>
  )
}

export function Switch({ on, onChange, children }: { on: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <button type="button" role="switch" aria-checked={on} className="switch" onClick={() => onChange(!on)}>
      <i aria-hidden />
      <span>{children}</span>
    </button>
  )
}

export function Slide({ label, value, min, max, step = 1, show, onChange }: { label: string; value: number; min: number; max: number; step?: number; show: string; onChange: (n: number) => void }) {
  return (
    <label className="slide">
      <span>{label}<b>{show}</b></span>
      <input
        type="range" aria-label={label} min={min} max={max} step={step} value={value} aria-valuetext={show}
        style={{ '--v': `${((value - min) / (max - min)) * 100}%` } as React.CSSProperties}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  )
}

export const useGo = () => {
  const nav = useNavigate()
  return (to: string) => nav(to, { viewTransition: true })
}
export { Link }

/** In-page link that goes through the router, so scroll restoration does not undo it */
export function Jump({ to, className, current, onClick, children }: { to: string; className?: string; /** for tabs: this one is open */ current?: boolean; onClick?: () => void; children: ReactNode }) {
  const { search } = useLocation()
  return <Link to={{ search, hash: to }} className={className} onClick={onClick} aria-current={current ? 'true' : undefined}>{children}</Link>
}

/** Tabs that show one part of a lesson at a time. The address keeps the part, so links and Back work. */
export function Parts({ list, now }: { list: [id: string, label: string][]; now: string }) {
  const { search } = useLocation()
  return <nav className="parts" aria-label="Parts of this lesson">{list.map(([id, l]) => <Link key={id} to={{ search, hash: id }} preventScrollReset aria-current={id === now ? 'true' : undefined}>{l}</Link>)}</nav>
}

export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))
