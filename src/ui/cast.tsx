import type { ReactNode } from 'react'
import type { Art, Mood, Place, Time } from '../data/stories'

/** Everybody and everything in the tale. Flat fills, one thin line. Each drawing is 100 wide. */
const wood = '#c98f5a', paper = '#fffaf0'

const eyes = (x: number, y: number, gap: number, m: Mood, r = 4.4) =>
  m === 'sleep' ? <path d={`M${x - gap - 5} ${y}q5 5 10 0M${x + gap - 5} ${y}q5 5 10 0`} fill="none" />
  : m === 'yay' ? <path d={`M${x - gap - 5} ${y + 2}q5-8 10 0M${x + gap - 5} ${y + 2}q5-8 10 0`} fill="none" />
  : <g className="blink">{[x - gap, x + gap].map((c) => <g key={c}><circle className="dot" cx={c} cy={y} r={r} /><circle className="lit" cx={c + 1.4} cy={y - 1.5} r={r * 0.33} /></g>)}</g>
const mouth = (x: number, y: number, m: Mood) =>
  m === 'yay' ? <path d={`M${x - 7} ${y - 1}h14q-1 10-7 10t-7-10z`} fill="#d9534a" />
  : m === 'sad' ? <path d={`M${x - 5} ${y + 4}q5-6 10 0`} fill="none" />
  : m === 'sleep' ? <circle cx={x} cy={y + 2} r="2.6" fill="#d9534a" />
  : <path d={`M${x - 5} ${y}q5 5 10 0`} fill="none" />
const blush = (x: number, y: number, gap: number) => <g className="blush"><ellipse cx={x - gap} cy={y} rx="5" ry="3.2" /><ellipse cx={x + gap} cy={y} rx="5" ry="3.2" /></g>
const zzz = <g className="zed"><path d="M82 16h9l-9 10h9" fill="none" /><path d="M94 2h6l-6 7h6" fill="none" /></g>
const label = (t: string | undefined, x: number, y: number, size: number) => t && <text x={x} y={y} fontSize={size} textAnchor="middle">{t}</text>
const flip = (n: ReactNode) => <>{n}<g transform="matrix(-1 0 0 1 100 0)">{n}</g></>

const starAt = (x: number, y: number, r: number) => Array.from({ length: 10 }, (_, i) => { const d = i % 2 ? r * 0.45 : r, t = (i / 10) * Math.PI * 2; return `${i ? 'L' : 'M'}${(x + d * Math.sin(t)).toFixed(1)} ${(y - d * Math.cos(t)).toFixed(1)}` }).join('') + 'z'
/** One way to build a person, so everybody belongs to the same school. Children are shorter than grown-ups. */
type Look = { skin: string; hair: string; robe: string; neck?: string; back?: ReactNode; front: ReactNode; over?: ReactNode; prop?: ReactNode; old?: boolean; tall?: boolean; brow?: string }
const person = (l: Look): [number, (m: Mood) => ReactNode] => {
  const b = l.tall ? 168 : 138, up = l.tall ? 20 : 0
  return [b + 10 + up, (m) => <g transform={up ? `translate(0 ${up})` : undefined}>
    {l.prop}{flip(<path d={`M41 ${b - 10}v12`} strokeWidth="6" />)}{flip(<path d={`M31 ${b + 8}q0-9 12-9q6 0 6 9z`} fill="#4a3a55" />)}
    {l.back}
    <path d={`M50 62C34 62 27 82 ${l.tall ? 17 : 20} ${b - 4}q30 11 ${l.tall ? 66 : 60} 0C73 82 66 62 50 62z`} fill={l.robe} />
    <path d="M40 66 50 98 60 66z" fill={paper} /><path d="M47 73h6l2 17-5 6-5-6z" fill={l.neck ?? 'var(--yellow)'} /><path d={`M50 98V${b - 1}`} />
    {m === 'yay'
      ? flip(<><circle cx="8" cy="52" r="6" fill={l.skin} /><path d="M37 72C25 74 18 68 14 52L3 58c4 20 14 30 31 32z" fill={l.robe} /></>)
      : flip(<><circle cx="17" cy="114" r="6" fill={l.skin} /><path d="M35 70C22 76 14 92 10 109l14 6c3-12 7-20 13-26z" fill={l.robe} /></>)}
    {l.neck && <path d="M33 63q17 12 34 0l3 10q-20 14-40 0z" fill={l.neck} />}
    {flip(<ellipse cx="25" cy="46" rx="4.5" ry="6" fill={l.skin} />)}<path d="M25 40c0-34 50-34 50 0 0 18-10 28-25 28S25 58 25 40z" fill={l.skin} />
    {eyes(50, 45, 11, m, 3.7)}{m === 'sad' ? <path d="M33 38l9-3M67 38l-9-3" stroke={l.brow} /> : <path d="M34 36q5-4 9-1M66 36q-5-4-9-1" fill="none" stroke={l.brow} />}
    <path d="M48.500 50q1.500 2.500 3.500 0" fill="none" />{blush(50, 53, 17)}{mouth(50, 57, m)}{l.old && <path d="M31 47l-3-1M31 50l-3 1M69 47l3-1M69 50l3 1" fill="none" />}
    {l.front}{l.over}{m === 'sleep' && zzz}
  </g>]
}
const hat = (fill: string, band = 'var(--yellow)') => <><path d="M27 24 46-14q8-6 16 0l-5 6 16 32z" fill={fill} /><path d="M28 17q22 9 44 0l3 8q-25 9-50 0z" fill={band} /><ellipse cx="50" cy="26" rx="38" ry="6.5" fill={fill} /></>
const robe = '#5b4fa0', night = '#3f3a5c', steel = '#b8bfd2'

const people = {
  mira: person({ skin: '#d6966c', hair: '#5a3428', robe: robe, neck: 'var(--yellow)',
    back: flip(<><path d="M27 34C14 40 14 62 20 76l10-2C28 60 30 50 34 44z" fill="#5a3428" /><path d="M19 75l12-2 1 5-12 2z" fill="var(--bad)" /><path d="M21 80l10-2q2 10-6 14-5-6-4-12z" fill="#5a3428" /></>),
    front: <><path d="M23 44C17 4 83 4 77 44 74 33 66 26 55 23 46 32 34 32 27 34q-3 4-4 10z" fill="#5a3428" /><path d="M55 23q-1-6-6-9" fill="none" /></> }),
  tobin: person({ skin: '#8f5b3c', hair: '#2f2430', robe: '#3f7f8f', neck: 'var(--orange)',
    front: <path d="M24 42C18 30 20 20 27 18 27 8 38 4 43 9 48 1 60 3 61 9 70 6 77 14 74 21 81 25 80 34 76 42 76 32 71 27 65 28 60 24 54 25 50 28 45 24 39 25 35 28 28 27 25 33 24 42z" fill="#2f2430" /> }),
  juno: person({ skin: '#f4cda6', hair: '#2b2a45', robe: '#a84f6d', neck: 'var(--sky)',
    back: <path d="M22 40C14 0 86 0 78 40l4 30q-32 10-64 0z" fill="#2b2a45" />,
    front: <path d="M24 42C16 6 84 6 76 42L72 32H28z" fill="#2b2a45" />,
    over: <><g fill="#ffffff55" stroke="var(--orange)"><rect x="31" y="38" width="16" height="14" rx="4" /><rect x="53" y="38" width="16" height="14" rx="4" /></g><path d="M47 43h6" stroke="var(--orange)" /></> }),
  rafe: person({ skin: '#ecd0be', hair: '#2a2833', robe: night, brow: '#2a2833',
    back: <path d="M22 62C8 66 12 92 22 92h56c10 0 14-26 0-30z" fill="#575078" />,
    front: <><path d="M23 46C14 4 84 0 78 40 76 32 72 27 68 25 60 26 46 32 40 46 38 40 38 36 40 31 32 34 26 38 23 46z" fill="#2a2833" /><path d="M58 11C48 16 40 28 40 42 44 34 54 28 62 26 58 22 57 16 58 11z" fill="#dfe3f2" /></> }),
  alder: person({ skin: '#edc3a0', hair: '#e4e4f0', robe: '#3f8069', neck: 'var(--pink)', tall: true, old: true, brow: '#8d8aa8',
    back: flip(<path d="M27 28C16 36 16 58 24 68l12-6z" fill="#e4e4f0" />), front: <path d="M24 42C22 26 34 22 50 30 66 22 78 26 76 42 72 34 62 34 50 32 38 34 28 34 24 42z" fill="#e4e4f0" />, over: hat('#3f8069') }),
  hazel: person({ skin: '#f3cfae', hair: '#b8552f', robe: '#4d74c4', neck: 'var(--lime)', tall: true,
    back: <path d="M24 30C10 44 12 74 20 84h60c8-10 10-40-4-54z" fill="#b8552f" />, front: <path d="M24 42C22 24 36 20 58 24 70 26 78 30 76 42 68 38 62 34 58 28 50 36 34 36 24 42z" fill="#b8552f" />, over: hat('#4d74c4', 'var(--lime)') }),
  linden: person({ skin: '#7d4e35', hair: '#f0eef6', robe: '#b26a34', neck: 'var(--sky)', tall: true, old: true, brow: '#f0eef6',
    front: <><path d="M25 44c0 34 14 42 25 42s25-8 25-42c-4 12-10 13-16 9-4-3-14-3-18 0-6 4-12 3-16-9z" fill="#f0eef6" /><path d="M45 60q5 4 10 0" fill="none" /></>, over: hat('#b26a34', 'var(--sky)') }),
  orla: person({ skin: '#b97a52', hair: '#d9d6e6', robe: '#8d6a3f', neck: 'var(--bad)', old: true, brow: '#8d8aa8',
    prop: <g transform="rotate(16 78 70)"><path d="M72 20h12v90H72z" fill={paper} /><ellipse cx="78" cy="20" rx="6" ry="3" fill="#f2d9ab" /></g>,
    back: flip(<circle cx="24" cy="58" r="10" fill="#d9d6e6" />), front: <path d="M24 42C22 24 78 24 76 42 68 32 32 32 24 42z" fill="#d9d6e6" />,
    over: <><path d="M23 30C22-4 78-4 77 30q-27-9-54 0z" fill="#a4703f" /><path d="M24 22q26-9 52 0" fill="none" />{flip(<circle cx="40" cy="17" r="8" fill="var(--sky)" />)}</> }),
  button: person({ skin: '#f0c39d', hair: '#4a3a40', robe: '#c2463f', tall: true, brow: '#4a3a40', neck: undefined,
    front: <><path d="M24 44C22 30 30 26 34 28v8zM76 44c2-14-6-18-10-16v8z" fill="#4a3a40" /><path d="M50 53c-6-4-14 0-19-4 1 11 13 12 19 6 6 6 18 5 19-6-5 4-13 0-19 4z" fill="#4a3a40" /></>,
    over: <><path d="M32 24V-8h36v32z" fill={night} /><path d="M32 12h36v9H32z" fill="var(--yellow)" /><path d="M22 25q28 9 56 0" strokeWidth="6" />{[112, 128, 144].map((y) => <circle key={y} cx="42" cy={y} r="4" fill="var(--yellow)" />)}</> }),
  vera: person({ skin: '#f0c39d', hair: '#4a3a40', robe: '#c2463f', neck: 'var(--lilac)', brow: '#4a3a40',
    back: <circle cx="50" cy="4" r="13" fill="#4a3a40" />, front: <path d="M24 44C16 6 84 6 76 44 74 32 64 26 50 26 36 26 26 32 24 44z" fill="#4a3a40" />,
    over: <><circle cx="39" cy="45" r="8.5" fill="#2f2a3d" /><circle cx="61" cy="45" r="8.5" fill="#2f2a3d" /><path d="M47 43q3-2 6 0" fill="none" /></> }),
  nell: person({ skin: '#e8b48c', hair: '#8c3f2a', robe: '#8fa3b8', neck: 'var(--lime)', brow: '#8c3f2a',
    back: flip(<path d="M30 26C12 30 12 56 20 68l14-8z" fill="#8c3f2a" />),
    front: <path d="M23 45C15 4 85 4 77 45 73 36 70 32 64 34 60 28 55 28 50 33 45 28 40 28 36 34 30 32 27 36 23 45z" fill="#8c3f2a" /> }),
  willa: person({ skin: '#e8b48c', hair: '#e4e4f0', robe: '#8fa3b8', neck: 'var(--lime)', old: true, brow: '#8d8aa8',
    back: <circle cx="50" cy="6" r="14" fill="#e4e4f0" />, front: <path d="M23 45C15 4 85 4 77 45 73 36 70 32 64 34 60 28 55 28 50 33 45 28 40 28 36 34 30 32 27 36 23 45z" fill="#e4e4f0" />,
    over: <g fill="#ffffff55">{flip(<circle cx="39" cy="46" r="8" />)}<path d="M47 45h6" /></g> }),
  guest1: person({ skin: '#f4cda6', hair: '#c98f3f', robe: '#7bb886', neck: 'var(--pink)', front: <path d="M22 46C12 6 88 6 78 46 74 30 60 26 50 27 40 26 26 30 22 46z" fill="#c98f3f" /> }),
  guest2: person({ skin: '#6f4430', hair: '#2f2430', robe: '#d98bb0', neck: 'var(--lime)', back: <circle cx="50" cy="34" r="35" fill="#2f2430" />, front: <path d="M25 40C26 16 74 16 75 40 66 28 34 28 25 40z" fill="#2f2430" /> }),
}

const draw: Record<Art, [height: number, (m: Mood, t?: string) => ReactNode]> = {
  ...people,
  letter: [66, (m, t) => <>
    <g className="flap">{flip(m === 'sad' ? <path d="M28 36C16 36 6 46 4 62c8-6 12-4 14 0 2-6 8-6 12-2z" fill="#e6e9fa" /> : <path d="M30 44C14 44 4 28 2 6c10 0 14 4 16 8 4-4 12 0 18 12z" fill="#e6e9fa" />)}</g>
    <path d="M24 20h52v38H24z" fill={paper} /><path d="M24 20 50 42l26-22" fill={paper} />{t ? <><circle cx="50" cy="42" r="14" fill="var(--yellow)" />{label(t, 50, 50, 23)}</> : <><circle cx="50" cy="41" r="8" fill="var(--bad)" /><path d={starAt(50, 41, 5.5)} fill="#fff" stroke="none" /></>}
  </>],
  grim: [150, (m) => <>
    {flip(<><path d="M30 142h18v-26H32z" fill={steel} /><path d="M26 142q0-8 12-8h10v14H26z" fill="#8f97b0" /></>)}<path d="M50 20C46 4 58-4 74 2 66 6 62 12 60 22z" fill="var(--bad)" />
    <path d="M26 68q24-12 48 0l-5 52q-19 8-38 0z" fill={steel} /><path d="M50 64v58M30 96q20 8 40 0" fill="none" /><path d={starAt(50, 82, 10)} fill="var(--yellow)" />
    {flip(m === 'yay' ? <><path d="M28 72C14 68 8 56 8 42l10-2c2 12 8 18 18 22z" fill={steel} /><circle cx="12" cy="38" r="7" fill="#8f97b0" /></> : <><path d="M30 68C16 74 12 90 14 106l11-1c0-12 3-19 11-24z" fill={steel} /><circle cx="19" cy="110" r="7" fill="#8f97b0" /></>)}{flip(<circle cx="26" cy="70" r="9" fill="#8f97b0" />)}
    <path d="M28 58V40c0-30 44-30 44 0v18q-22 10-44 0z" fill={steel} /><path d="M30 34h40v14H30z" fill="#2f2a45" />{flip(<circle className="blink" cx="41" cy="41" r="3.6" fill="var(--yellow)" stroke="none" />)}<path d="M50 48v12M41 53v5M59 53v5" />
  </>],
  house: [96, () => <><path d="M70 30V8h12v32z" fill="#b5654a" /><path d="M14 94V44h72v50z" fill="#f2c48d" /><path d="M4 48 50 8l46 40z" fill="#8a5a86" /><path d="M40 94V70c0-14 20-14 20 0v24z" fill="#5a7fa8" /><circle className="dot" cx="55" cy="80" r="1.800" />{flip(<><rect x="20" y="56" width="14" height="16" rx="2" fill="var(--yellow)" /><path d="M27 56v16M20 64h14" /></>)}<circle cx="50" cy="35" r="7" fill="var(--yellow)" /></>],
  sign: [92, (_, t) => <><path d="M46 30h8v62h-8z" fill={wood} /><path d="M8 8h70l16 17-16 17H8z" fill={paper} />{label(t, 44, 36, 30)}</>],
  tower: [170, () => <>
    <path className="beam" d="M60 48l40-14v30zM40 48 0 34v30z" fill="#fff3b0" /><path d="M28 168 34 62h32l6 106z" fill="#b7addf" /><path d="M33 84h10v7H33zM54 104h11v7H54zM34 126h12v7H34zM56 146h11v7H56z" fill="#a093d2" stroke="none" />
    <rect x="30" y="36" width="40" height="28" rx="3" fill="var(--yellow)" /><path d="M43 36v28M57 36v28M27 64h46" strokeWidth="4" /><path d="M22 38 50 4l28 34z" fill={robe} /><path d={starAt(50, 4, 7)} fill="var(--yellow)" />
    <path d="M42 168v-14c0-11 16-11 16 0v14z" fill="#7b5a8c" />{[[42, 98], [50, 128]].map(([x, y]) => <rect key={y} x={x} y={y} width="8" height="13" rx="4" fill="var(--yellow)" />)}
  </>],
  room: [84, (m) => <><path d="M4 82V26C4 10 16 2 30 2h40c14 0 26 8 26 24v56z" fill="#f7d3a1" /><path d="M4 66h92v16H4z" fill={wood} />{(m === 'yay' ? [22, 50, 78] : [50]).map((x) => <g key={x}><path d={`M${x} 3v16`} /><path d={`M${x - 9} 28q9-18 18 0z`} fill="var(--yellow)" /><rect x={x - 11} y="48" width="22" height="18" fill="#a86f45" /><rect x={x - 5} y="41" width="12" height="7" fill={paper} /></g>)}</>],
  door: [120, (m) => <><path d="M10 118V46C10-10 90-10 90 46v72z" fill={m === 'yay' ? '#ffe58a' : '#7b5a8c'} />{m === 'yay' ? <path d="M12 118V46c0-22 10-34 24-38v98z" fill="#a86f45" /> : <><path d="M20 118V48c0-40 60-40 60 0v70z" fill="#a86f45" /><path d="M40 22v96M60 22v96" /></>}</>],
  lamp: [104, (m) => <>{m !== 'sad' && <circle className="glowing" cx="50" cy="44" r="48" fill="#fff3b0" />}<path d="M30 88h40l6 14H24z" fill={wood} /><path d="M34 88c-14-18-14-44 0-58h32c14 14 14 40 0 58z" fill={m === 'sad' ? '#8d8aa8' : '#fff'} /><path d="M32 30h36l-6-12H38z" fill={wood} />{m === 'sad' ? <path className="zed" d="M50 70q-8-8 0-14t0-14" fill="none" /> : <path d="M50 42c12 14 14 20 10 28-4 9-16 9-20 0-4-8-2-14 10-28z" fill="#ff9a4d" />}</>],
  scroll: [76, () => <><path d="M16 12h66v52H16z" fill={paper} /><path d="M28 26h42M28 38h42M28 50h26" /><ellipse cx="14" cy="38" rx="9" ry="30" fill="#f2d9ab" /><ellipse cx="86" cy="38" rx="9" ry="30" fill="#f2d9ab" /></>],
  star: [76, (m) => { const old = m === 'sad'; return <><path d="M16 12h66v52H16z" fill={old ? '#d5cfc4' : paper} /><path d="M49 17l6.500 13 14 2-10 10 2.500 14L49 49l-13 7 2.500-14-10-10 14-2z" fill={old ? '#aaa49a' : 'var(--yellow)'} /><ellipse cx="14" cy="38" rx="9" ry="30" fill={old ? '#b9b2a4' : '#f2d9ab'} /><ellipse cx="86" cy="38" rx="9" ry="30" fill={old ? '#b9b2a4' : '#f2d9ab'} /></> }],
  long: [62, () => <><path d="M12 10h76v42H12z" fill={paper} /><path d="M36 10v42M62 10v42" strokeDasharray="4 5" /><path d="M20 22h10M20 32h10M44 22h10M44 32h10M70 22h10M70 32h10M20 42h10M44 42h10" /><ellipse cx="10" cy="31" rx="7" ry="27" fill="#f2d9ab" /><ellipse cx="90" cy="31" rx="7" ry="27" fill="#f2d9ab" /></>],
  strip: [100, (_, t) => <><path d="M8 8h84v84H8z" fill={paper} />{(t?.length ?? 0) > 2 ? label(t, 50, 62, 34) : label(t, 50, 74, 66)}</>],
  splash: [30, () => <><path d="M4 22c14-12 78-12 92 0-14 10-78 10-92 0z" fill="#dff1ff" /><path d="M20 12 14 2M50 8V-4M80 12l6-10" /></>],
  quill: [104, () => <><path d="M50 72C40 40 58 8 90 2c2 34-12 60-34 68z" fill={paper} /><path d="M48 84C54 56 66 30 84 10" fill="none" /><path d="M26 68h38v8l8 8v18H18V84l8-8z" fill="#5b6fb5" /></>],
  lock: [116, () => <><path d="M26 54V36c0-34 48-34 48 0v18" fill="none" /><rect x="10" y="52" width="80" height="60" rx="14" fill="var(--yellow)" /><path d="M50 92s-18-10-18-20c0-9 14-11 18-2 4-9 18-7 18 2 0 10-18 20-18 20z" fill="var(--bad)" /></>],
  key: [52, () => <><path d="M46 20h50v18H84v-8h-8v8H64v-8H46z" fill="var(--yellow)" /><circle cx="26" cy="26" r="23" fill="var(--yellow)" /><path d="M26 38s-13-7-13-14c0-7 10-8 13-1 3-7 13-6 13 1 0 7-13 14-13 14z" fill="var(--bad)" /></>],
  chest: [86, (_, t) => <><path d="M6 40c0-46 88-46 88 0z" fill={wood} /><rect x="6" y="40" width="88" height="44" fill={wood} /><path d="M22 10v74M78 10v74" /><rect x="36" y="28" width="28" height="28" rx="5" fill="var(--yellow)" /><circle className="dot" cx="50" cy="40" r="4" /><path d="M50 42v8" />{t && <><rect x="12" y="58" width="76" height="23" rx="6" fill={paper} />{label(t, 50, 76, 18)}</>}</>],
  gate: [96, (m) => <>{flip(<><path d="M2 94V16l7-10 7 10v78z" fill={wood} />{m === 'yay' && <path d="M16 30l12 8v46l-12 8z" fill="#e0b27e" />}</>)}{m !== 'yay' && <><path d="M16 30h68v58H16z" fill="#e0b27e" /><path d="M33 30v58M50 30v58M67 30v58" /><path d="M16 46h68" strokeWidth="5" /></>}</>],
  clock: [104, () => <><path d="M24 92l-8 10M76 92l8 10" /><path d="M10 34C8 16 22 8 36 14zM90 34c2-18-12-26-26-20z" fill="var(--yellow)" /><circle cx="50" cy="56" r="40" fill="var(--court)" /><circle cx="50" cy="56" r="29" fill="#fff" /><path d="M50 38v18l12 8" fill="none" /></>],
  bell: [100, () => <><path d="M50 4v10" /><path d="M18 74c10-8 6-60 32-60s22 52 32 60z" fill="var(--yellow)" /><path d="M8 76h84" /><path d="M40 80q10 16 20 0" fill="var(--bad)" /></>],
  book: [88, (m) => <>{m === 'yay' && <><path d="M20 68v20l5-5 5 5V68z" fill="var(--bad)" /><path d="M42 72v16l5-5 5 5V72z" fill="var(--court)" /><path d="M72 68v20l5-5 5 5V68z" fill="#6f9fe0" /></>}<path d="M2 14v62h96V14z" fill="#7b5a8c" /><path d="M50 14C38 4 20 4 6 10v60c14-6 32-6 44 4 12-10 26-10 44-4V10C76 4 62 4 50 14z" fill={paper} /><path d="M50 14v60M16 24q12-4 24 1M16 36q12-4 24 1M16 48q12-4 24 1M60 25q12-5 24-1M60 37q12-5 24-1" fill="none" /></>],
  basket: [96, (m, t) => <><path d="M14 46C14-10 86-10 86 46" fill="none" />{m !== 'ok' && <g transform="translate(18 14) scale(.64)">{draw.star[1](m)}</g>}<path d="M4 46h92l-10 48H14z" fill="#e0b27e" /><path d="M8 62h84M11 78h78M32 46l5 48M50 46v48M68 46l-5 48" />{t && <><rect x="5" y="56" width="90" height="26" rx="7" fill={paper} />{label(t, 50, 75, 18)}</>}</>],
  gem: [92, (_, t) => <><path d="M26 6h48l22 28-46 54L4 34z" fill="var(--lilac)" /><path d="M4 34h92M26 6l12 28 12 54 12-54L74 6" fill="none" opacity=".35" />{label(t, 50, 54, 42)}</>],
  coin: [70, () => <><ellipse cx="50" cy="38" rx="42" ry="30" fill="#c3c9da" /><ellipse cx="50" cy="32" rx="42" ry="30" fill="#e6e9f4" /><path d={starAt(50, 33, 16)} fill="var(--yellow)" /></>],
  scales: [84, (_, t) => <><path d="M46 14h8v56h-8z" fill={wood} /><path d="M26 82q0-12 24-12t24 12z" fill={wood} /><path d="M8 16h84" strokeWidth="5" />{flip(<><path d="M12 16 2 44M12 16l12 28" fill="none" /><path d="M0 44h28q-3 14-14 14T0 44z" fill="var(--yellow)" /></>)}<circle cx="50" cy="16" r="15" fill={paper} />{label(t, 50, 24, 20)}</>],
  lantern: [126, (m, t) => <><path d="M50 0v14" /><path d="M30 14h40v8H30zM30 104h40v8H30z" fill="var(--bad)" /><path d="M50 112v12" /><rect x="6" y="22" width="88" height="82" rx="32" fill={m === 'sad' ? '#5f5b78' : 'var(--yellow)'} />{label(t, 50, 80, 48)}</>],
  page: [116, (m, t) => m === 'yay'
    ? <><path d="M8 4h84v108H8z" fill={paper} /><path d="M22 84h56M22 96h40" />{label(t, 50, 62, 50)}</>
    : <><path d="M8 4h84v108H8z" fill="#7b5a8c" /><path d="M18 14h64v88H18z" fill="none" stroke="#fff" /><path d="M50 40l5 11 12 1.500-9 8 2.500 12L50 66l-10.500 6.500 2.500-12-9-8 12-1.500z" fill="var(--yellow)" /></>],
  castle: [96, () => <>
    <path d="M0 92C8 74 24 66 50 66s42 8 50 26z" fill="#6f8f6a" /><path d="M20 80V46h60v34q-30 8-60 0z" fill="#b7addf" /><path d="M20 46v-6h8v6h8v-6h8v6h12v-6h8v6h8v-6h8v6" fill="#b7addf" />
    {[[10, 34, 15, 84], [75, 34, 15, 84], [40, 24, 20, 78], [27, 40, 10, 60], [63, 40, 10, 60]].map(([x, y, w, e]) => <g key={x}><path d={`M${x} ${e}V${y}h${w}v${e - y}z`} fill="#cfc7ee" /><path d={`M${x - 3} ${y}l${w / 2 + 3} ${-w * 1.2}l${w / 2 + 3} ${w * 1.2}z`} fill={robe} /><rect x={x + w / 2 - 2.5} y={y + 7} width="5" height="9" rx="2.5" fill="var(--yellow)" /></g>)}
    <path d="M42 78V62c0-11 16-11 16 0v16z" fill="#7b5a8c" /><path d={starAt(50, -1, 6)} fill="var(--yellow)" />
  </>],
  hook: [126, (m, t) => <><rect x="16" y="2" width="68" height="44" rx="10" fill={paper} />{t && t.length > 2 ? label(t, 50, 33, 24) : label(t, 50, 38, 40)}<path d="M50 46v10q0 10 12 8" fill="none" strokeWidth="4" />{m === 'yay' && <><path d="M36 60q14 8 28 0l18 60q-32 10-64 0z" fill={robe} /><path d={starAt(50, 94, 11)} fill="var(--yellow)" /></>}</>],
  cloak: [112, (_, t) => <><path d="M34 6q16 12 32 0l28 98q-44 14-88 0z" fill={robe} /><path d="M34 6q16 12 32 0l5 14q-21 12-42 0z" fill="var(--yellow)" /><rect x="17" y="50" width="66" height="34" rx="8" fill={paper} />{label(t, 50, 75, 26)}</>],
  tree: [62, () => <><g fill="none" stroke="#8a5f40" strokeLinecap="round"><path d="M50-40v55" strokeWidth="13" /><path d="M50 13Q46 30 22.700 36M50 13q4 17 27.300 23" strokeWidth="9" /><path d="M22.700 36Q20 50 9 57M22.700 36q2 14 13.700 21M77.300 36q-2 14-13.700 21M77.300 36q2 14 13.700 21" strokeWidth="6" /></g><g fill="#8fc57a">{[[36, 22], [64, 22], [12, 44], [33, 46], [67, 46], [88, 44], [43, 6], [57, 4]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="5" ry="3" transform={`rotate(${i % 2 ? 30 : -30} ${x} ${y})`} />)}</g></>],
  tome: [108, (_, t) => <><path d="M10 6h72q8 0 8 8v90H18q-8 0-8-8z" fill="#d9675c" /><path d="M12 92h76v11H18q-7 0-6-11z" fill={paper} /><rect x="24" y="20" width="54" height="48" rx="8" fill={paper} />{(t?.length ?? 0) > 2 ? label(t, 51, 51, 21) : label(t, 51, 58, 40)}</>],
  pot: [92, () => <><path className="zed" d="M34 18q-8-8 0-16M52 16q-8-8 0-16M70 18q-8-8 0-16" fill="none" /><path d="M8 42h84c0 32-10 46-42 46S8 74 8 42z" fill="#6d6690" /><ellipse cx="50" cy="40" rx="44" ry="11" fill="#ff9a4d" /><path d="M4 52h8M88 52h8" strokeWidth="6" /></>],
  soup: [58, () => <><path className="zed" d="M40 12q-6-6 0-12M60 12q-6-6 0-12" fill="none" /><path d="M6 24h88c0 22-16 32-44 32S6 46 6 24z" fill="var(--sky)" /><ellipse cx="50" cy="24" rx="44" ry="8" fill="#ff9a4d" /></>],
  plate: [30, (_, t) => <><path d="M2 6h96q-4 20-24 22H26Q6 26 2 6z" fill="#fff" /><path d="M2 6q48 10 96 0" fill="none" />{label(t, 50, 25, 17)}</>],
  card: [32, (_, t) => <><rect x="2" y="2" width="96" height="28" rx="8" fill="var(--pink)" />{label(t, 50, 22.5, (t?.length ?? 0) > 8 ? 15 : 19)}</>],
  hatch: [92, (m) => <><path d="M4 4h92v72H4z" fill={wood} /><path d="M14 14h72v54H14z" fill={m === 'yay' ? '#ffe58a' : '#7b5a8c'} />{m === 'yay' ? <><path d="M14 14 4 22v46l10 0zM86 14l10 8v46H86z" fill="#e0b27e" /><path d="M30 68c0-24 40-24 40 0z" fill="#ff9a4d" /><path className="zed" d="M44 40q-5-6 0-12M56 40q-5-6 0-12" fill="none" /></> : <><path d="M16 16h33v50H16zM51 16h33v50H51z" fill="#e0b27e" /><path d="M43 42h2M55 42h2" strokeWidth="5" /></>}<path d="M0 76h100v12H0z" fill={wood} /></>],
  menu: [122, () => <><path d="M50 2 22 18h56z" fill="none" /><rect x="6" y="18" width="88" height="100" rx="8" fill="#4a6a5a" /><path d="M20 36h40M20 62h34M20 88h40" stroke="#fff" /><path d="M20 46h24M20 72h20M20 98h26" stroke="#ffffff90" /><g transform="translate(66 30) scale(.2)"><path d="M6 24h88c0 22-16 32-44 32S6 46 6 24z" fill="#ff9a4d" /></g><circle cx="76" cy="66" r="7" fill="var(--yellow)" /><path d="M68 98l8-14 8 14z" fill="var(--pink)" /></>],
  mill: [112, () => <><path d="M50 20V8h34" fill="none" strokeWidth="5" /><circle cx="86" cy="8" r="6" fill="var(--bad)" /><path d="M22 34c0-20 56-20 56 0z" fill="var(--lilac)" /><path d="M16 34h68L70 60H30z" fill={wood} /><rect x="20" y="60" width="60" height="48" rx="6" fill="#e0b27e" /><rect x="32" y="76" width="36" height="20" rx="3" fill={paper} /><path d="M38 90h1M46 86h1M54 90h1M61 86h1M50 82h1" strokeWidth="4" /></>],
  badge: [112, (m, t) => <>{m !== 'sad' && <circle className="glowing" cx="50" cy="68" r="48" fill="#fff3b0" />}<path d="M30 2l14 38M70 2 56 40" stroke={m === 'sad' ? '#77738f' : '#3f7fd0'} strokeWidth="6" /><circle cx="50" cy="68" r="35" fill={m === 'sad' ? '#a7a3bb' : 'var(--yellow)'} /><circle cx="50" cy="68" r="26" fill={paper} />{t ? label(t, 50, 82, 40) : <path d={starAt(50, 68, 17)} fill="var(--yellow)" />}{m === 'sad' && <path d="M26 44l48 48" strokeWidth="5" />}</>],
  snap: [112, (m, t) => <><rect x="4" y="4" width="92" height="104" rx="8" fill={paper} /><path d="M14 14h72v56H14z" fill={m === 'sad' ? '#55516b' : robe} /><path d={starAt(50, 43, 22)} fill={m === 'sad' ? '#77738f' : 'var(--yellow)'} />{label(t, 50, 101, 28)}</>],
  rail: [6, () => <path d="M0 3h100" strokeWidth="6" />],
  fork: [100, (m) => <path d={m === 'yay' ? 'M0 0c60 0 40 100 100 100' : 'M0 100c60 0 40-100 100-100'} fill="none" strokeWidth="6" strokeDasharray="1 12" />],
  spark: [98, (m) => <>{m !== 'sad' && <circle className="glowing" cx="50" cy="50" r="50" fill="#fff3b0" />}<path d={starAt(50, 52, 47)} fill={m === 'sad' ? '#77738f' : 'var(--yellow)'} /></>],
  table: [84, (m) => <><rect x="2" y="2" width="96" height="80" rx="6" fill={paper} /><path d="M2 22V8q0-6 6-6h84q6 0 6 6v14z" fill="#6f9fe0" />{m === 'yay' && <path d="M2 42h96v20H2z" fill="var(--yellow)" />}<path d="M2 22h96M2 42h96M2 62h96M36 2v80M68 2v80" />{[12, 32, 52, 72].map((y) => <path key={y} d={`M10 ${y}h${y === 32 ? 12 : 17}M44 ${y}h15M76 ${y}h${y === 72 ? 9 : 14}`} stroke={y === 12 ? '#fff' : 'var(--ink)'} />)}</>],
  shelf: [22, () => <><path d="M12 10h14c0 6-6 10-14 11zM88 10H74c0 6 6 10 14 11z" fill="#8a5f40" /><path d="M2 2h96v8H2z" fill={wood} /></>],
  cake: [92, () => <><path className="zed" d="M50 14q-6-6 0-13" fill="none" /><path d="M46 16h8v20h-8z" fill="var(--bad)" /><path d="M10 52c0-22 80-22 80 0v30H10z" fill="#e0b27e" /><path d="M10 52c0-22 80-22 80 0v6q-8 12-16 0-8 12-16 0-8 12-16 0-8 12-16 0-8 12-16 0z" fill="var(--pink)" /><path d="M2 82h96" strokeWidth="5" /></>],
  bowl: [66, (_, t) => <><ellipse cx="50" cy="14" rx="46" ry="11" fill="#5b6fb5" />{t !== '0' && [26, 50, 74].slice(0, Number(t) || 3).map((x) => <ellipse key={x} cx={x} cy="13" rx="13" ry="7" fill="var(--yellow)" />)}<path d="M4 15c4 36 20 48 46 48s42-12 46-48c-12 14-80 14-92 0z" fill="var(--sky)" />{label(t, 50, 54, 28)}</>],
  cell: [104, (m, t) => <><path d="M4 102V30q0-28 28-28h36q28 0 28 28v72z" fill={m === 'sad' ? '#77738f' : '#ffe58a'} /><rect x="12" y="22" width="76" height="30" rx="7" fill={paper} />{label(t, 50, 44, 22)}<rect x="24" y="64" width="52" height="28" fill={m === 'sad' ? '#55516b' : '#5b4a86'} /><path d="M16 92h68v8H16z" fill={wood} />{m === 'sad' && <path className="zed" d="M34 14q-10-10 0-20t0-18M52 12q-10-10 0-20t0-18M70 14q-10-10 0-20t0-18" fill="none" strokeWidth="5" />}</>],
  block: [38, (m, t) => <><rect x="2" y="2" width="96" height="34" rx="6" fill={m === 'yay' ? 'var(--yellow)' : m === 'sad' ? '#a7a3bb' : '#cfc7ee'} />{label(t, 50, 26, (t?.length ?? 0) > 8 ? 11 : 19)}{m === 'sad' && <path d="M36 2l-3 7M66 36l3-7" fill="none" />}</>],
  wall: [62, (m, t) => <><rect x="1" y="1" width="98" height="56" rx="3" fill={m === 'sad' ? '#dcd8e8' : '#fff'} />{m === 'yay' ? <><path d="M4 4h92v50H4z" fill="#7fb4ea" /><circle cx="22" cy="17" r="7" fill="var(--yellow)" /><path d="M4 42q24-8 46-2t46-2v16H4z" fill="var(--court)" /><path d="M54 26h28v22H54z" fill="#e2665a" /><path d="M49 27l19-15 19 15z" fill="#5b4a86" /><path d="M63 35h10v13H63z" fill="#5b4a86" /></> : m === 'sad' ? <circle className="zed" cx="50" cy="29" r="9" fill="none" strokeDasharray="34 24" /> : t === 'plan' && <path d="M4 4h92v50H4zM12 9h20v16H12zM49 12h38v36H49zM63 35h10v13H63z" fill="none" strokeDasharray="4 3" />}<path d="M10 57h12v4H10zM78 57h12v4H78z" fill={wood} /></>],
  stamp: [104, () => <><circle cx="50" cy="18" r="16" fill={wood} /><path d="M42 32h16l4 34H38z" fill={wood} /><path d="M10 66h80v18H10z" fill="#5b6fb5" /><path d="M16 84h68v8H16z" fill="var(--bad)" /><path d="M6 101h88" strokeDasharray="6 6" /></>],
  dots: [58, () => <><rect x="2" y="2" width="96" height="54" rx="9" fill={paper} />{[[16, 1, 1, 0, 1, 0, 0], [40, 1, 0, 1, 1, 0, 1], [64, 1, 1, 1, 0, 0, 0]].map(([x, ...on]) => on.map((v, i) => <circle key={`${x}${i}`} cx={x + (i % 2) * 11 + 2} cy={15 + Math.floor(i / 2) * 14} r={v ? 4 : 1} fill="var(--ink)" stroke="none" />))}</>],
  sack: [104, (_, t) => <><path d="M34 22C6 40-6 100 14 102h72c20-2 8-62-20-80z" fill="#d9b07a" /><path d="M34 22C26 14 24 6 28 2q11 7 22 0 11 7 22 0c4 4 2 12-6 20z" fill="#c99a5e" /><path d="M32 22h36" strokeWidth="5" />{label(t, 50, 74, (t?.length ?? 0) > 5 ? 20 : (t?.length ?? 0) > 4 ? 23 : 32)}</>],
  paths: [34, () => <path d="M0 17 33 0H67L100 17M0 17 33 34H67M33 0v34" fill="none" strokeWidth="4" />],
  lines: [43, () => <path d="M50 2 18 23 0 43M18 23 33 43M50 2 82 23 67 43M82 23 100 43" fill="none" strokeWidth="2" />],
  spoon: [118, () => <><circle className="glowing" cx="50" cy="34" r="46" fill="#fff3b0" /><path d="M45 58h10l4 54q-9 8-18 0z" fill="var(--yellow)" /><ellipse cx="50" cy="34" rx="25" ry="32" fill="var(--yellow)" /><ellipse cx="50" cy="32" rx="16" ry="22" fill="#fff" opacity=".45" stroke="none" /></>],
  ladder: [250, () => <><path d="M14 4h14v242H14zM72 4h14v242H72z" fill={wood} />{[26, 66, 106, 146, 186, 226].map((y) => <path key={y} d={`M28 ${y}h44v10H28z`} fill="#e0b27e" />)}</>],
  frame: [44, () => <rect x="1.500" y="1.500" width="97" height="41" rx="9" fill="#ffffff55" />],
}

export const tall = (art: Art) => draw[art][0] / 100

export function Draw({ art, m = 'ok', t }: { art: Art; m?: Mood; t?: string }) {
  const [h, make] = draw[art]
  return <svg className="art" viewBox={`-3 -3 106 ${h + 6}`} aria-hidden>{make(m, t)}</svg>
}

/** The painted page behind the characters. 100 wide, and the ground is 11 high. */
const skies: Record<Time, [sky: string, glow: string, sea: string, hill: string]> = {
  dusk: ['#ffc7a6', '#ffdfb8', '#8d86cf', '#a992cf'],
  night: ['#3d4a8f', '#4b59a3', '#2f3a78', '#37437f'],
  dawn: ['#ffe2a0', '#fff0c9', '#7cc3dc', '#a6d3b4'],
}
export function Backdrop({ place, time }: { place: Place; time: Time }) {
  const [sky, glow, sea, hill] = skies[time]
  const inside = place === 'study'
  return (
    <svg className="tale-back" viewBox="0 0 100 66" preserveAspectRatio="xMidYMax slice" aria-hidden>
      {place === 'hall' ? <>
        <path d="M0 0h100v66H0z" fill="#a99fd8" /><path d="M0 0h100v66H0z" fill="#2c2560" opacity={time === 'night' ? 0.32 : 0} />
        <path d="M6 14h8M22 8h7M88 12h7M4 40h8M30 47h8M64 49h9M90 44h7M44 6h8" stroke="#8a7fc0" strokeWidth=".8" strokeLinecap="round" />
        {[20, 50, 80].map((x) => <g key={x}><path d={`M${x - 8.500} 47V25q0-10 8.500-15q8.500 5 8.500 15v22z`} fill="#7467ad" /><path d={`M${x - 6.500} 45V26q0-9 6.500-13q6.500 4 6.500 13v19z`} fill={sky} />{time === 'night' && <><circle className="twinkle" cx={x - 2} cy="24" r=".6" fill="#fff3c4" /><circle className="twinkle" cx={x + 3} cy="31" r=".5" fill="#fff3c4" /></>}<path d={`M${x} 13v32M${x - 6.500} 30h13`} stroke="#7467ad" strokeWidth=".8" /></g>)}
        {[35, 65].map((x) => <g key={x}><path d={`M${x} 0v13`} stroke="#54488c" strokeWidth=".5" /><circle className="twinkle" cx={x} cy="16.500" r="6" fill="#fff3b0" opacity=".5" /><circle cx={x} cy="16.500" r="3" fill="#ffe58a" /></g>)}
        <path d="M0 55h100v11H0z" fill="#7467ad" /><path d="M0 58.500h100M0 62.500h100M12 55v3.500M37 55v3.500M62 55v3.500M87 55v3.500M24 58.500v4M50 58.500v4M75 58.500v4" stroke="#5d5196" strokeWidth=".4" />
      </> : inside ? <>
        <path d="M0 0h100v66H0z" fill="#e9b98a" /><path d="M0 0h100v66H0z" fill="#5b3f7a" opacity={time === 'night' ? 0.28 : 0} />
        <circle cx="50" cy="29" r="11.500" fill="#a86f45" /><circle cx="50" cy="29" r="9.800" fill={sky} /><circle cx="53" cy="26" r="2.600" fill="#fff3c4" /><path d="M50 19v20M40 29h20" stroke="#a86f45" strokeWidth="1" />
        {[6, 76].map((x) => <g key={x}><path d={`M${x} 27h18v1.500H${x}z`} fill="#a86f45" />{['#d9675c', '#6f9fe0', '#ffd84d', '#7bb886', '#d98bb0'].map((c, i) => <path key={c} d={`M${x + 1 + i * 3} ${20 - (i % 2) * 1.500}h2.600v${7 + (i % 2) * 1.500}h-2.600z`} fill={c} />)}</g>)}
        <path d="M0 55h100v11H0z" fill="#b97f50" /><path d="M0 58.500h100M0 62.500h100" stroke="#9d6840" strokeWidth=".4" />
      </> : <>
        <path d="M0 0h100v66H0z" fill={sky} /><circle cx={time === 'dawn' ? 70 : 80} cy={time === 'night' ? 23 : 38} r={time === 'night' ? 9 : 14} fill={glow} />
        <circle cx={time === 'dawn' ? 70 : 80} cy={time === 'night' ? 23 : 38} r={time === 'night' ? 4 : 7} fill={time === 'night' ? '#fff3c4' : '#fff6d6'} />
        {time === 'night' && [[8, 22], [20, 28], [31, 19], [44, 25], [58, 20], [67, 30], [93, 32], [14, 8], [38, 7], [62, 9], [90, 10]].map(([x, y], i) => <circle key={x} className="twinkle" style={{ animationDelay: `${-i * 0.7}s` }} cx={x} cy={y} r=".45" fill="#fff3c4" />)}
        {time !== 'night' && <g fill="#fff" opacity=".7"><rect x="10" y="24" width="16" height="3" rx="1.500" /><rect x="15" y="21.500" width="9" height="3" rx="1.500" /><rect x="42" y="19" width="13" height="2.600" rx="1.300" /></g>}
        <path d="M0 52V44q12-9 26-3t26-3 24 1 24-3v16z" fill={hill} />
        {place === 'town' && <><g fill={sea}><path d="M2 58V44l7-6 7 6v14zM17 58V40l6-7 6 7v18zM38 58V45l6-5 6 5v13zM51 58V41l5-6 5 6v17zM88 58V42l6-7 6 7v16z" /></g><path d="M7 47h3v4H7zM21 43h3v4h-3zM43 48h3v4h-3zM55 45h3v4h-3zM93 46h3v4h-3z" fill="#ffe58a" /><path d="M-2 66V55h104v11z" fill={time === 'night' ? '#6d6790' : '#c9a9b8'} /><path d="M4 58.500h8M20 61h9M38 58.500h8M54 61.500h9M70 58.500h8M86 61h9M10 64h8M46 64h8M78 64h8" stroke="#00000022" strokeWidth=".7" strokeLinecap="round" /></>}
        {place === 'lake' && <><path d="M0 50h100v16H0z" fill={sea} /><path className="swell" d="M30 54h9M52 56.500h12M74 53.500h8M10 57h10" stroke="#fff" strokeWidth=".5" strokeLinecap="round" opacity=".4" /></>}
        {place === 'shore' && <><path d="M0 48h100v10H0z" fill={sea} /><path className="swell" d="M20 51h9M66 52h10" stroke="#fff" strokeWidth=".5" strokeLinecap="round" opacity=".4" /><path d="M-2 66V56c28-4 76-3 104 0v10z" fill="#6f8f6a" /></>}
        {place === 'meadow' && <path d="M-2 66V55c30-4 74-3 104 0v11z" fill="#6f8f6a" />}
        {place === 'yard' && <><path d="M0 56V32h6v-3h5v3h6v-3h5v3h6v-3h5v3h6v-3h5v3h6v-3h5v3h6v-3h5v3h6v-3h5v3h6v-3h5v3h12v24z" fill="#a99fd8" /><path d="M0 56V32h100v24z" fill="#2c2560" opacity={time === 'night' ? 0.28 : 0} /><path d="M8 38h7M28 44h8M52 39h7M74 43h8M90 37h6M14 50h7M42 51h7M64 50h7" stroke="#8a7fc0" strokeWidth=".8" strokeLinecap="round" /><path d="M0 55h100v11H0z" fill="#86a27c" /><path d="M10 59h4M34 62h4M60 59h4M84 62h4" stroke="#6f8f6a" strokeWidth=".8" strokeLinecap="round" /></>}
      </>}
    </svg>
  )
}
export const Waves = ({ time }: { time: Time }) => <svg className="tale-waves" viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden><path className="swell" d="M-6 14V6q4-4 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0v8z" fill={time === 'night' ? '#4c5cae' : time === 'dusk' ? '#a79fe0' : '#9ad6e8'} /></svg>
