import type { CSSProperties, SVGProps } from 'react'

/** Kiki the paper bird, small: she is the message in every lab. */
export function Pip({ mood = 'ok', fill = '#fff', ...p }: { mood?: 'ok' | 'sad' | 'yay'; fill?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 66 70" aria-hidden {...p}>
      <g transform="translate(1 10) scale(0.64)" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" fill={fill}>
        <path d="M16 60 2 32l34 22z" fill="var(--lilac)" /><path d="M12 58l66-14-14 36H36z" /><path d="M26 58 38 4l32 46z" /><path d="M38 4l10 50 22-4z" fill="var(--lilac)" />
        <path d="M88 27l12 9-14 7z" fill="var(--orange)" /><path d="M56 36 74 14l18 20-16 24z" />
        {mood === 'yay' ? <path d="M70 35q5-8 10 0" fill="none" /> : mood === 'sad' ? <path d="M70 32q5 7 11 0" fill="none" /> : <circle cx="76" cy="33" r="3.500" fill="var(--ink)" />}
      </g>
    </svg>
  )
}

export type MachineKind = 'user' | 'server' | 'db' | 'cache' | 'queue' | 'gate' | 'cdn' | 'worker' | 'book'

/** Flat machines, all drawn on a 64 grid with one line weight. */
export function Machine({ k, off, fill = 'var(--sheet)', lamp = 'var(--court)', ...p }: { k: MachineKind; off?: boolean; fill?: string; lamp?: string } & SVGProps<SVGSVGElement>) {
  const l = off ? 'var(--sheet)' : lamp
  const line: CSSProperties = { stroke: 'var(--line)', strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' }
  return (
    <svg viewBox="0 0 64 64" aria-hidden {...p}>
      <g style={{ ...line, fill }}>
        {k === 'user' && <><rect x="12" y="12" width="40" height="29" /><rect x="18" y="18" width="28" height="17" style={{ fill: l }} /><path d="M12 41 5 54h54l-7-13z" /><path d="M27 48h10" /></>}
        {k === 'server' && <>{[6, 24, 42].map((y) => <g key={y}><rect x="8" y={y} width="48" height="16" /><path d={`M32 ${y + 8}h16`} /><circle cx="18" cy={y + 8} r="4.2" style={{ fill: l }} /></g>)}</>}
        {k === 'db' && <><path d="M10 14v36c0 5 10 9 22 9s22-4 22-9V14" /><ellipse cx="32" cy="14" rx="22" ry="8.5" style={{ fill: l }} /><path d="M10 27c0 5 10 9 22 9s22-4 22-9M10 39c0 5 10 9 22 9s22-4 22-9" fill="none" /></>}
        {k === 'cache' && <><rect x="6" y="10" width="52" height="44" /><path d="M6 32h52" /><rect x="13" y="19" width="10" height="13" style={{ fill: l }} /><rect x="29" y="16" width="10" height="16" style={{ fill: l }} /><rect x="20" y="41" width="12" height="13" style={{ fill: l }} /><rect x="40" y="38" width="10" height="16" style={{ fill: l }} /></>}
        {k === 'queue' && <><path d="M4 18h56M4 46h56" /><rect x="8" y="23" width="13" height="18" style={{ fill: l }} /><rect x="26" y="23" width="13" height="18" style={{ fill: l }} /><rect x="44" y="23" width="13" height="18" /></>}
        {k === 'gate' && <><path d="M32 60V26" /><path d="M8 8h36l12 9-12 9H8z" style={{ fill: l }} /><path d="M56 34H26l-10 7 10 7h30z" /></>}
        {k === 'cdn' && <><path d="M8 26v32h48V26" /><path d="M5 26 11 8h42l6 18z" style={{ fill: l }} /><path d="M23 26 25 8M41 26 39 8" /><rect x="26" y="38" width="14" height="20" /></>}
        {k === 'worker' && <><path d="M32 12V5" /><rect x="10" y="13" width="44" height="34" /><circle cx="23" cy="29" r="4.5" style={{ fill: l }} /><circle cx="41" cy="29" r="4.5" style={{ fill: l }} /><path d="M25 39h14M20 47v11M44 47v11" /></>}
        {k === 'book' && <><path d="M32 15C25 9 15 8 6 10v42c9-2 19-1 26 5 7-6 17-7 26-5V10c-9-2-19-1-26 5z" style={{ fill: l }} /><path d="M32 15v42" /></>}
        {off && <path d="M6 6l52 52M58 6 6 58" style={{ stroke: 'var(--bad)', strokeWidth: 6 }} />}
      </g>
    </svg>
  )
}
