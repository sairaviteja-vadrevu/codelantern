import type { ReactNode } from 'react'
import type { Art, Mood, Place, Time } from '../data/stories'

/** Everybody and everything in the tale. Flat fills, one thin line. Each drawing is 100 wide. */
const fur = '#a9714b', cream = '#ffe7c9', wood = '#c98f5a', paper = '#fffaf0'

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

const tortoise = (shell: string, shawl: string) => (m: Mood) => <>
  <path d="M5 108C3 52 26 30 50 30s47 22 45 78z" fill={shell} />
  <path d="M10 70l18-8 8-24M90 70l-18-8-8-24M7 94l20-6M93 94l-20-6" fill="none" />
  <path d="M27 110c0-32 10-42 23-42s23 10 23 42z" fill="#dceab8" /><path d="M32 90q18 8 36 0M31 100q19 8 38 0" fill="none" />
  {flip(<ellipse cx="22" cy="104" rx="12" ry="7" fill="#b7d68c" />)}
  <ellipse cx="50" cy="42" rx="27" ry="26" fill="#b7d68c" />
  <path d="M23 66q27 16 54 0l6 14q-33 18-66 0z" fill={shawl} /><circle cx="50" cy="78" r="4" fill="var(--yellow)" />
  {eyes(50, 42, 12, m, 3.8)}{flip(<circle cx="38" cy="42" r="10" fill="#ffffff66" />)}<path d="M48 42q2-3 4 0" fill="none" />
  {blush(50, 55, 19)}{mouth(50, 55, m)}<path d="M42 22q8-4 16 0" fill="none" />{m === 'sleep' && zzz}
</>

/** A ring of spikes, for a hedgehog. */
const spikes = Array.from({ length: 34 }, (_, i) => { const r = i % 2 ? 37 : 48, t = (i / 34) * Math.PI * 2; return `${i ? 'L' : 'M'}${(50 + r * Math.sin(t)).toFixed(1)} ${(52 - r * Math.cos(t)).toFixed(1)}` }).join('') + 'z'
const starAt = (x: number, y: number, r: number) => Array.from({ length: 10 }, (_, i) => { const d = i % 2 ? r * 0.45 : r, t = (i / 10) * Math.PI * 2; return `${i ? 'L' : 'M'}${(x + d * Math.sin(t)).toFixed(1)} ${(y - d * Math.cos(t)).toFixed(1)}` }).join('') + 'z'
const robe = '#5b4fa0', stone = '#a5a3b8'

const draw: Record<Art, [height: number, (m: Mood, t?: string) => ReactNode]> = {
  nilo: [128, (m) => <>
    <path d="M68 106c14 8 32 0 30-20-10 6-18 4-30 0z" fill={fur} />{flip(<ellipse cx="37" cy="121" rx="12" ry="5.5" fill={fur} />)}
    {flip(<circle cx="22" cy="20" r="9" fill={fur} />)}
    <path d="M27 120C20 84 34 62 50 62s30 22 23 58z" fill={fur} /><ellipse cx="50" cy="100" rx="15" ry="19" fill={cream} />
    {flip(m === 'yay' ? <ellipse cx="21" cy="72" rx="6.5" ry="16" transform="rotate(-38 21 72)" fill={fur} /> : <ellipse cx="27" cy="94" rx="6.5" ry="16" transform="rotate(20 27 94)" fill={fur} />)}
    <path d="M58 72l12 24-12 5-9-23z" fill="var(--yellow)" /><path d="M27 63q23 14 46 0l1 10q-24 14-48 0z" fill="var(--yellow)" />
    <ellipse cx="50" cy="38" rx="33" ry="30" fill={fur} /><path d="M50 40c-8-8-24 0-22 12 2 10 12 14 22 14s20-4 22-14c2-12-14-20-22-12z" fill={cream} />
    {eyes(50, 34, 16, m)}{blush(50, 50, 22)}<ellipse className="dot" cx="50" cy="46" rx="6" ry="4.4" />{mouth(50, 54, m)}
    <path d="M24 50l-12-3M24 55l-11 3M76 50l12-3M76 55l11 3" fill="none" />
  </>],
  moss: [112, tortoise('#6fae6a', 'var(--pink)')],
  fern: [112, tortoise('#6b9bd1', 'var(--yellow)')],
  sage: [112, tortoise('#d98bb0', 'var(--sky)')],
  kiki: [82, (m) => <>
    <path d="M16 60 2 32l34 22z" fill="var(--lilac)" /><path d="M12 58l66-14-14 36H36z" fill={paper} />
    <g className="flap"><path d="M26 58 38 4l32 46z" fill={paper} /><path d="M38 4l10 50 22-4z" fill="var(--lilac)" /></g>
    <path d="M88 27l12 9-14 7z" fill="var(--yellow)" /><path d="M56 36 74 14l18 20-16 24z" fill={paper} />
    {m === 'yay' ? <path d="M70 35q5-8 10 0" fill="none" /> : <><g className="blink"><circle className="dot" cx="76" cy="33" r="4.6" /><circle className="lit" cx="77.600" cy="31.400" r="1.600" /></g>{m === 'sad' && <><path d="M69 26l9-3" /><path d="M75 41q5 7 0 9-5-2 0-9z" fill="#6fb7f2" /></>}</>}
    {m !== 'sad' && <g className="blush"><ellipse cx="69" cy="42" rx="4.500" ry="3" /></g>}
  </>],
  rook: [100, (m) => <>
    <path d="M40 88v9M60 88v9" /><path d="M42 84l8 14 8-14z" fill="#3f3a5c" />{flip(<path d="M32 50C14 32 2 44 2 74l11-7 4 12 9-9 8 10z" fill="#575078" />)}
    <path d="M24 62c0-20 12-28 26-28s26 8 26 28-10 30-26 30-26-10-26-30z" fill="#3f3a5c" /><path d="M44 12l2-10 6 8 8-6-2 10z" fill="#3f3a5c" /><circle cx="50" cy="34" r="24" fill="#3f3a5c" />
    {flip(<circle cx="39" cy="32" r="8.5" fill="#fff" />)}{eyes(50, 33, 10, m, 3.6)}{m !== 'sad' && <path d="M30 24l15 5M70 24l-15 5" strokeWidth="4" />}
    <path d="M42 41h16l-8 15z" fill="var(--yellow)" />
  </>],
  wanda: [64, (m) => <>
    <path className="zed" d="M36 6q-4-9-13-5M36 6q4-9 13-5" fill="none" stroke="#fff" /><path d="M3 42C3 12 54 4 74 30q8 8 12-2-10-6-9-19 9 1 14 9 3-9 9-10 2 16-8 24C88 58 62 62 40 62 18 62 3 58 3 42z" fill="#6f9fe0" />
    <path d="M4 46q32 14 66 4-10 12-30 12C18 62 5 58 4 46z" fill="#fff" /><path d="M14 56l3 5M26 57l2 5M38 57v5M50 56l-1 5" fill="none" />
    {m === 'yay' ? <path d="M20 34q5-8 10 0" fill="none" /> : <g className="blink"><circle className="dot" cx="25" cy="33" r="4" /><circle className="lit" cx="26.4" cy="31.6" r="1.4" /></g>}<g className="blush"><ellipse cx="33" cy="41" rx="5" ry="3" /></g><path d="M10 43q8 5 14 0" fill="none" />
  </>],
  clip: [82, (m) => <>
    {flip(<><path d="M22 66 10 78M30 70l-7 10M22 48 12 38" fill="none" /><path d="M4 38c-8-14 2-28 14-28l-4 14 13-5c4 12-8 26-23 19z" fill="#f2705a" /></>)}
    <path d="M36 34V22M64 34V22" /><ellipse cx="50" cy="54" rx="34" ry="24" fill="#f2705a" />{flip(<circle cx="36" cy="22" r="8.5" fill="#fff" />)}{eyes(50, 22, 14, m, 4)}
    {blush(50, 54, 22)}{mouth(50, 52, m)}<path d="M41 13c0-14 18-14 18 0z" fill="var(--sky)" /><path d="M38 13h24" strokeWidth="4" />
  </>],
  sol: [104, (m) => <>
    <path d="M74 92c10-8 20-4 22 8H70z" fill="#93a8bd" /><path d="M18 100C14 60 20 8 50 8s36 52 32 92z" fill="#93a8bd" /><ellipse cx="50" cy="82" rx="20" ry="18" fill="#dfe8f0" />
    {flip(<ellipse cx="18" cy="84" rx="6" ry="15" transform="rotate(26 18 84)" fill="#93a8bd" />)}{eyes(50, 34, 14, m, 5)}{blush(50, 46, 20)}
    <ellipse cx="50" cy="48" rx="13" ry="9" fill="#dfe8f0" /><ellipse className="dot" cx="50" cy="43" rx="5" ry="3.6" />{mouth(50, 49, m)}<path d="M36 47l-13-2M36 51l-12 3M64 47l13-2M64 51l12 3" fill="none" />
  </>],
  pua: [108, (m) => <>
    {flip(<path d="M38 98v6H26" fill="none" />)}<path d="M50 4c22 0 32 20 32 52 0 28-12 44-32 44S18 84 18 56C18 24 28 4 50 4z" fill="#403b5c" />{flip(<path d="M20 48C8 62 8 76 14 86l10-12z" fill="#403b5c" />)}
    <path d="M50 58c14 0 22 6 22 18 0 14-10 24-22 24S28 90 28 76c0-12 8-18 22-18z" fill="#fff" />{flip(<ellipse cx="37" cy="34" rx="12" ry="14" fill="#fff" />)}
    {eyes(50, 32, 13, m)}{blush(50, 44, 17)}<path d="M40 38q10-8 20 0l-10 20z" fill="#ff9a4d" /><path d="M43 44h14" />
  </>],
  bramble: [108, (m) => <>
    {flip(<ellipse cx="36" cy="102" rx="11" ry="5" fill={cream} />)}<path d={spikes} fill="#8a6a55" /><path d="M50 26c22 0 31 16 31 38S69 101 50 101 19 86 19 64s9-38 31-38z" fill={cream} />
    <path d="M32 40l9-9 9 7 9-7 9 9" fill="none" /><path d="M24 76q26 15 52 0l4 13q-30 17-60 0z" fill="var(--lime)" /><circle cx="50" cy="87" r="4" fill="var(--yellow)" />
    {eyes(50, 52, 14, m)}{blush(50, 63, 20)}<ellipse className="dot" cx="50" cy="59" rx="5.5" ry="4.2" />{mouth(50, 67, m)}
  </>],
  pico: [112, (m) => <>
    <path d="M70 102c26 4 32-18 20-28" fill="none" />{flip(<><circle cx="20" cy="24" r="18" fill="#b9b4d6" /><circle cx="20" cy="24" r="10" fill="var(--pink)" /></>)}
    {flip(<ellipse cx="38" cy="106" rx="11" ry="5" fill="#b9b4d6" />)}<path d="M28 106c-6-26 4-46 22-46s28 20 22 46z" fill="#b9b4d6" /><ellipse cx="50" cy="92" rx="12" ry="13" fill="#fff" />
    <ellipse cx="50" cy="46" rx="29" ry="26" fill="#b9b4d6" /><path d="M27 64q23 13 46 0l2 10q-25 14-50 0z" fill="var(--sky)" />
    {eyes(50, 42, 13, m)}{blush(50, 54, 19)}<circle cx="50" cy="51" r="4" fill="var(--pink)" />{mouth(50, 57, m)}<path d="M26 50l-12-2M26 55l-11 4M74 50l12-2M74 55l11 4" fill="none" />
  </>],
  ilva: [152, (m) => <>
    <path d="M42 136v12h-8M58 136v12h8" fill="none" /><path d="M50 56c28 8 36 48 36 82H14c0-34 8-74 36-82z" fill={robe} />
    {[[32, 118, 6], [66, 108, 7], [48, 128, 4], [42, 98, 4], [70, 128, 4]].map(([x, y, s]) => <path key={x} d={starAt(x, y, s)} fill="var(--yellow)" stroke="none" />)}
    <path d="M40 72c-6-12-4-28 0-38h20c4 10 6 26 0 38q-10 8-20 0z" fill="#e3ebf7" /><path d="M48 8C58-4 78-4 92 8c-14-2-26 2-34 10z" fill="#7a8fb8" />
    <circle cx="50" cy="28" r="22" fill="#e3ebf7" /><path d="M30 20q20-14 40 0" fill="none" />{eyes(50, 27, 11, m)}{blush(50, 37, 16)}
    <path d="M43 34h14l-7 28z" fill="#ff9a4d" />{m === 'yay' && <path d="M45 41h10" />}<path d="M34 68q16 12 32 0l4 9q-20 14-40 0z" fill="var(--yellow)" />
  </>],
  dot: [86, (m) => <>
    <g className="flap">{flip(<><path d="M46 44C36 10 6 6 4 24c-2 16 18 28 42 26z" fill="#e6e9fa" /><path d="M46 50C24 50 8 60 16 74c8 12 26 0 30-16z" fill="#c9cff2" /><circle cx="19" cy="26" r="6" fill="var(--yellow)" /></>)}</g>
    <path d="M45 24C42 10 36 6 30 4M55 24c3-14 9-18 15-20" fill="none" /><ellipse cx="50" cy="60" rx="12" ry="23" fill={paper} /><path d="M40 60h20M41 69h18" fill="none" /><circle cx="50" cy="34" r="17" fill={paper} />
    {eyes(50, 33, 7.5, m, 4)}{blush(50, 41, 11)}{mouth(50, 40, m)}
  </>],
  grum: [84, (m) => <>
    <path d="M4 82c-2-14 6-22 14-24-6-26 8-40 32-40s38 14 32 40c8 2 16 10 14 24z" fill={stone} />{flip(<circle cx="29" cy="20" r="14" fill={stone} />)}{flip(<circle cx="29" cy="20" r="8.500" fill="#fff" />)}{eyes(50, 20, 21, m, 4.600)}
    <path d={m === 'yay' ? 'M22 44q28 22 56 0' : 'M22 48q28 6 56 0'} fill="none" /><path d="M30 82q-2-14 8-18M70 82q2-14-8-18M12 70l6 4M86 64l-6 5M44 28l5 5-4 5" fill="none" /><path d="M62 30l4 3" />
    {flip(<path d="M6 82h24" strokeWidth="5" />)}
  </>],
  hut: [92, (_m) => <><path d="M14 90V48h72v42z" fill="#f2c48d" /><path d="M2 52C14 40 28 10 50 6c22 4 36 34 48 46-16 6-80 6-96 0z" fill="#8fb573" /><path d="M24 44q4-16 14-24M76 44Q72 28 62 20" fill="none" /><path d="M38 90V72c0-16 24-16 24 0v18z" fill="#7b5a8c" /><circle cx="74" cy="66" r="7" fill="var(--yellow)" /></>],
  isle: [72, (_m, t) => <><path d="M4 66C10 40 30 30 50 30s40 10 46 36z" fill="#8fc57a" /><path d="M0 66h100" /><path d="M24 40V24" /><circle cx="24" cy="18" r="13" fill="#6fae6a" /><path d="M62 62V26" /><rect x="44" y="6" width="38" height="28" rx="3" fill={paper} />{label(t, 63, 28, 24)}</>],
  tower: [150, () => <>
    <path className="beam" d="M58 26l42-16v32zM42 26 0 10v32z" fill="#fff3b0" /><path d="M30 148 38 42h24l8 106z" fill="#fff" /><path d="M36.300 66h27.400l1.800 22h-31zM33 112h34l1.800 22H31z" fill="var(--bad)" />
    <rect x="37" y="16" width="26" height="22" fill="var(--yellow)" /><path d="M32 16 50 2l18 14z" fill="var(--bad)" /><path d="M32 40h36" strokeWidth="4" />
    {[72, 96, 118].map((y) => <rect key={y} x="46" y={y} width="8" height="11" rx="4" fill="var(--yellow)" />)}
  </>],
  room: [84, (m) => <><path d="M4 82V26C4 10 16 2 30 2h40c14 0 26 8 26 24v56z" fill="#f7d3a1" /><path d="M4 66h92v16H4z" fill={wood} />{(m === 'yay' ? [22, 50, 78] : [50]).map((x) => <g key={x}><path d={`M${x} 3v16`} /><path d={`M${x - 9} 28q9-18 18 0z`} fill="var(--yellow)" /><rect x={x - 11} y="48" width="22" height="18" fill="#a86f45" /><rect x={x - 5} y="41" width="12" height="7" fill={paper} /></g>)}</>],
  door: [120, (m) => <><path d="M10 118V46C10-10 90-10 90 46v72z" fill={m === 'yay' ? '#ffe58a' : '#7b5a8c'} />{m === 'yay' ? <path d="M12 118V46c0-22 10-34 24-38v98z" fill="#a86f45" /> : <><path d="M20 118V48c0-40 60-40 60 0v70z" fill="#a86f45" /><path d="M40 22v96M60 22v96" /></>}</>],
  lamp: [104, (m) => <>{m !== 'sad' && <circle className="glowing" cx="50" cy="44" r="48" fill="#fff3b0" />}<path d="M30 88h40l6 14H24z" fill={wood} /><path d="M34 88c-14-18-14-44 0-58h32c14 14 14 40 0 58z" fill={m === 'sad' ? '#8d8aa8' : '#fff'} /><path d="M32 30h36l-6-12H38z" fill={wood} />{m === 'sad' ? <path className="zed" d="M50 70q-8-8 0-14t0-14" fill="none" /> : <path d="M50 42c12 14 14 20 10 28-4 9-16 9-20 0-4-8-2-14 10-28z" fill="#ff9a4d" />}</>],
  scroll: [76, () => <><path d="M16 12h66v52H16z" fill={paper} /><path d="M28 26h42M28 38h42M28 50h26" /><ellipse cx="14" cy="38" rx="9" ry="30" fill="#f2d9ab" /><ellipse cx="86" cy="38" rx="9" ry="30" fill="#f2d9ab" /></>],
  star: [76, (m) => { const old = m === 'sad'; return <><path d="M16 12h66v52H16z" fill={old ? '#d5cfc4' : paper} /><path d="M49 17l6.500 13 14 2-10 10 2.500 14L49 49l-13 7 2.500-14-10-10 14-2z" fill={old ? '#aaa49a' : 'var(--yellow)'} /><ellipse cx="14" cy="38" rx="9" ry="30" fill={old ? '#b9b2a4' : '#f2d9ab'} /><ellipse cx="86" cy="38" rx="9" ry="30" fill={old ? '#b9b2a4' : '#f2d9ab'} /></> }],
  long: [62, () => <><path d="M12 10h76v42H12z" fill={paper} /><path d="M36 10v42M62 10v42" strokeDasharray="4 5" /><path d="M20 22h10M20 32h10M44 22h10M44 32h10M70 22h10M70 32h10M20 42h10M44 42h10" /><ellipse cx="10" cy="31" rx="7" ry="27" fill="#f2d9ab" /><ellipse cx="90" cy="31" rx="7" ry="27" fill="#f2d9ab" /></>],
  strip: [100, (_, t) => <><path d="M8 8h84v84H8z" fill={paper} />{label(t, 50, 74, 66)}</>],
  splash: [30, () => <><path d="M4 22c14-12 78-12 92 0-14 10-78 10-92 0z" fill="#dff1ff" /><path d="M20 12 14 2M50 8V-4M80 12l6-10" /></>],
  quill: [104, () => <><path d="M50 72C40 40 58 8 90 2c2 34-12 60-34 68z" fill={paper} /><path d="M48 84C54 56 66 30 84 10" fill="none" /><path d="M26 68h38v8l8 8v18H18V84l8-8z" fill="#5b6fb5" /></>],
  lock: [116, () => <><path d="M26 54V36c0-34 48-34 48 0v18" fill="none" /><rect x="10" y="52" width="80" height="60" rx="14" fill="var(--yellow)" /><path d="M50 92s-18-10-18-20c0-9 14-11 18-2 4-9 18-7 18 2 0 10-18 20-18 20z" fill="var(--bad)" /></>],
  key: [52, () => <><path d="M46 20h50v18H84v-8h-8v8H64v-8H46z" fill="var(--yellow)" /><circle cx="26" cy="26" r="23" fill="var(--yellow)" /><path d="M26 38s-13-7-13-14c0-7 10-8 13-1 3-7 13-6 13 1 0 7-13 14-13 14z" fill="var(--bad)" /></>],
  chest: [86, () => <><path d="M6 40c0-46 88-46 88 0z" fill={wood} /><rect x="6" y="40" width="88" height="44" fill={wood} /><path d="M22 10v74M78 10v74" /><rect x="36" y="28" width="28" height="28" rx="5" fill="var(--yellow)" /><circle className="dot" cx="50" cy="40" r="4" /><path d="M50 42v8" /></>],
  gate: [96, (m) => <>{flip(<><path d="M2 94V16l7-10 7 10v78z" fill={wood} />{m === 'yay' && <path d="M16 30l12 8v46l-12 8z" fill="#e0b27e" />}</>)}{m !== 'yay' && <><path d="M16 30h68v58H16z" fill="#e0b27e" /><path d="M33 30v58M50 30v58M67 30v58" /><path d="M16 46h68" strokeWidth="5" /></>}</>],
  clock: [104, () => <><path d="M24 92l-8 10M76 92l8 10" /><path d="M10 34C8 16 22 8 36 14zM90 34c2-18-12-26-26-20z" fill="var(--yellow)" /><circle cx="50" cy="56" r="40" fill="var(--court)" /><circle cx="50" cy="56" r="29" fill="#fff" /><path d="M50 38v18l12 8" fill="none" /></>],
  bell: [100, () => <><path d="M50 4v10" /><path d="M18 74c10-8 6-60 32-60s22 52 32 60z" fill="var(--yellow)" /><path d="M8 76h84" /><path d="M40 80q10 16 20 0" fill="var(--bad)" /></>],
  book: [88, (m) => <>{m === 'yay' && <><path d="M20 68v20l5-5 5 5V68z" fill="var(--bad)" /><path d="M42 72v16l5-5 5 5V72z" fill="var(--court)" /><path d="M72 68v20l5-5 5 5V68z" fill="#6f9fe0" /></>}<path d="M2 14v62h96V14z" fill="#7b5a8c" /><path d="M50 14C38 4 20 4 6 10v60c14-6 32-6 44 4 12-10 26-10 44-4V10C76 4 62 4 50 14z" fill={paper} /><path d="M50 14v60M16 24q12-4 24 1M16 36q12-4 24 1M16 48q12-4 24 1M60 25q12-5 24-1M60 37q12-5 24-1" fill="none" /></>],
  basket: [96, (m) => <><path d="M14 46C14-10 86-10 86 46" fill="none" />{m !== 'ok' && <g transform="translate(18 14) scale(.64)">{draw.star[1](m)}</g>}<path d="M4 46h92l-10 48H14z" fill="#e0b27e" /><path d="M8 62h84M11 78h78M32 46l5 48M50 46v48M68 46l-5 48" /></>],
  shell: [90, (_, t) => <><path d="M50 86C20 84 2 60 4 40 10 6 90 6 96 40c2 20-16 44-46 46z" fill="var(--pink)" /><path d="M50 86 24 18M50 86l26-68" fill="none" opacity=".35" /><path d="M38 80h24l4 8H34z" fill="var(--orange)" />{label(t, 50, 60, 42)}</>],
  boat: [66, (_, t) => <><path d="M50 40V2" /><path d="M54 4l30 32H54z" fill="#fff" /><path d="M4 42h92c-4 16-14 22-24 22H28C18 64 8 58 4 42z" fill="var(--bad)" />{label(t, 50, 60, 18)}</>],
  lantern: [126, (_, t) => <><path d="M50 0v14" /><path d="M30 14h40v8H30zM30 104h40v8H30z" fill="var(--bad)" /><path d="M50 112v12" /><rect x="6" y="22" width="88" height="82" rx="32" fill="var(--yellow)" />{label(t, 50, 80, 48)}</>],
  page: [116, (m, t) => m === 'yay'
    ? <><path d="M8 4h84v108H8z" fill={paper} /><path d="M22 84h56M22 96h40" />{label(t, 50, 62, 50)}</>
    : <><path d="M8 4h84v108H8z" fill="#7b5a8c" /><path d="M18 14h64v88H18z" fill="none" stroke="#fff" /><path d="M50 40l5 11 12 1.500-9 8 2.500 12L50 66l-10.500 6.500 2.500-12-9-8 12-1.500z" fill="var(--yellow)" /></>],
  castle: [104, () => <>
    <path d="M2 90c0-16 20-18 26-8 8-12 36-12 44 0 8-10 26-6 26 8 0 14-96 14-96 0z" fill="#fff" />
    <path d="M22 84V48h56v36z" fill="#b7addf" />{[[14, 40, 16], [70, 40, 16], [40, 26, 20]].map(([x, y, w]) => <g key={x}><path d={`M${x} 84V${y}h${w}v${84 - y}z`} fill="#cfc7ee" /><path d={`M${x - 4} ${y}l${w / 2 + 4} ${-w * 1.150}l${w / 2 + 4} ${w * 1.150}z`} fill={robe} /><rect x={x + w / 2 - 3} y={y + 10} width="6" height="10" rx="3" fill="var(--yellow)" /></g>)}
    <path d="M43 84V70c0-10 14-10 14 0v14z" fill="#7b5a8c" /><path d={starAt(50, 1, 6)} fill="var(--yellow)" />
  </>],
  hook: [126, (m, t) => <><rect x="16" y="2" width="68" height="44" rx="10" fill={paper} />{label(t, 50, 38, 40)}<path d="M50 46v10q0 10 12 8" fill="none" strokeWidth="4" />{m === 'yay' && <><path d="M36 60q14 8 28 0l18 60q-32 10-64 0z" fill={robe} /><path d={starAt(50, 94, 11)} fill="var(--yellow)" /></>}</>],
  cloak: [112, (_, t) => <><path d="M34 6q16 12 32 0l28 98q-44 14-88 0z" fill={robe} /><path d="M34 6q16 12 32 0l5 14q-21 12-42 0z" fill="var(--yellow)" /><rect x="17" y="50" width="66" height="34" rx="8" fill={paper} />{label(t, 50, 75, 26)}</>],
  tree: [62, () => <><g fill="none" stroke="#8a5f40" strokeLinecap="round"><path d="M50-40v55" strokeWidth="13" /><path d="M50 13Q46 30 22.700 36M50 13q4 17 27.300 23" strokeWidth="9" /><path d="M22.700 36Q20 50 9 57M22.700 36q2 14 13.700 21M77.300 36q-2 14-13.700 21M77.300 36q2 14 13.700 21" strokeWidth="6" /></g><g fill="#8fc57a">{[[36, 22], [64, 22], [12, 44], [33, 46], [67, 46], [88, 44], [43, 6], [57, 4]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx="5" ry="3" transform={`rotate(${i % 2 ? 30 : -30} ${x} ${y})`} />)}</g></>],
  tome: [108, (_, t) => <><path d="M10 6h72q8 0 8 8v90H18q-8 0-8-8z" fill="#d9675c" /><path d="M12 92h76v11H18q-7 0-6-11z" fill={paper} /><rect x="24" y="20" width="54" height="48" rx="8" fill={paper} />{label(t, 51, 58, 40)}</>],
  pot: [92, () => <><path className="zed" d="M34 18q-8-8 0-16M52 16q-8-8 0-16M70 18q-8-8 0-16" fill="none" /><path d="M8 42h84c0 32-10 46-42 46S8 74 8 42z" fill="#6d6690" /><ellipse cx="50" cy="40" rx="44" ry="11" fill="#ff9a4d" /><path d="M4 52h8M88 52h8" strokeWidth="6" /></>],
  soup: [58, () => <><path className="zed" d="M40 12q-6-6 0-12M60 12q-6-6 0-12" fill="none" /><path d="M6 24h88c0 22-16 32-44 32S6 46 6 24z" fill="var(--sky)" /><ellipse cx="50" cy="24" rx="44" ry="8" fill="#ff9a4d" /></>],
  plate: [30, (_, t) => <><path d="M2 6h96q-4 20-24 22H26Q6 26 2 6z" fill="#fff" /><path d="M2 6q48 10 96 0" fill="none" />{label(t, 50, 25, 17)}</>],
  card: [32, (_, t) => <><rect x="2" y="2" width="96" height="28" rx="8" fill="var(--pink)" />{label(t, 50, 23, 19)}</>],
  hatch: [92, (m) => <><path d="M4 4h92v72H4z" fill={wood} /><path d="M14 14h72v54H14z" fill={m === 'yay' ? '#ffe58a' : '#7b5a8c'} />{m === 'yay' ? <><path d="M14 14 4 22v46l10 0zM86 14l10 8v46H86z" fill="#e0b27e" /><path d="M30 68c0-24 40-24 40 0z" fill="#ff9a4d" /><path className="zed" d="M44 40q-5-6 0-12M56 40q-5-6 0-12" fill="none" /></> : <><path d="M16 16h33v50H16zM51 16h33v50H51z" fill="#e0b27e" /><path d="M43 42h2M55 42h2" strokeWidth="5" /></>}<path d="M0 76h100v12H0z" fill={wood} /></>],
  menu: [122, () => <><path d="M50 2 22 18h56z" fill="none" /><rect x="6" y="18" width="88" height="100" rx="8" fill="#4a6a5a" /><path d="M20 36h40M20 62h34M20 88h40" stroke="#fff" /><path d="M20 46h24M20 72h20M20 98h26" stroke="#ffffff90" /><g transform="translate(66 30) scale(.2)"><path d="M6 24h88c0 22-16 32-44 32S6 46 6 24z" fill="#ff9a4d" /></g><circle cx="76" cy="66" r="7" fill="var(--yellow)" /><path d="M68 98l8-14 8 14z" fill="var(--pink)" /></>],
  mill: [112, () => <><path d="M50 20V8h34" fill="none" strokeWidth="5" /><circle cx="86" cy="8" r="6" fill="var(--bad)" /><path d="M22 34c0-20 56-20 56 0z" fill="var(--lilac)" /><path d="M16 34h68L70 60H30z" fill={wood} /><rect x="20" y="60" width="60" height="48" rx="6" fill="#e0b27e" /><rect x="32" y="76" width="36" height="20" rx="3" fill={paper} /><path d="M38 90h1M46 86h1M54 90h1M61 86h1M50 82h1" strokeWidth="4" /></>],
  badge: [112, (m, t) => <>{m !== 'sad' && <circle className="glowing" cx="50" cy="68" r="48" fill="#fff3b0" />}<path d="M30 2l14 38M70 2 56 40" stroke={m === 'sad' ? '#77738f' : '#3f7fd0'} strokeWidth="6" /><circle cx="50" cy="68" r="35" fill={m === 'sad' ? '#a7a3bb' : 'var(--yellow)'} /><circle cx="50" cy="68" r="26" fill={paper} />{t ? label(t, 50, 82, 40) : <path d={starAt(50, 68, 17)} fill="var(--yellow)" />}{m === 'sad' && <path d="M26 44l48 48" strokeWidth="5" />}</>],
  snap: [112, (m, t) => <><rect x="4" y="4" width="92" height="104" rx="8" fill={paper} /><path d="M14 14h72v56H14z" fill={m === 'sad' ? '#55516b' : robe} /><path d={starAt(50, 43, 22)} fill={m === 'sad' ? '#77738f' : 'var(--yellow)'} />{label(t, 50, 101, 28)}</>],
  rail: [6, () => <path d="M0 3h100" strokeWidth="6" />],
  fork: [100, (m) => <path d={m === 'yay' ? 'M0 0c60 0 40 100 100 100' : 'M0 100c60 0 40-100 100-100'} fill="none" strokeWidth="6" strokeDasharray="1 12" />],
  spark: [98, (m) => <>{m !== 'sad' && <circle className="glowing" cx="50" cy="50" r="50" fill="#fff3b0" />}<path d={starAt(50, 52, 47)} fill={m === 'sad' ? '#77738f' : 'var(--yellow)'} />{eyes(50, 50, 10, m === 'sad' ? 'sleep' : m, 3.600)}{mouth(50, 60, m === 'sad' ? 'ok' : m)}</>],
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
        <path d="M0 45h100v21H0z" fill={sea} /><path d="M6 45c4-5 14-5 18 0zM36 45c3-3 9-3 12 0z" fill={hill} />
        <path className="swell" d="M30 48.500h9M52 50.500h12M74 48h8M10 51h10" stroke="#fff" strokeWidth=".5" strokeLinecap="round" opacity=".4" />
        {place === 'home' && <><path d="M-2 66V56c20-3 80-3 104 0v10z" fill="#f5dca8" /><path d="M-2 66v-4c14-2 22 2 34 4zM102 66v-5c-10-1-20 2-28 5z" fill="#a9d18e" /></>}
        {place === 'story' && <><path d="M-2 66V55c30-4 74-3 104 0v11z" fill="#93c57f" /><path d="M4 56V36M95 56V34" stroke="#8a5f40" strokeWidth="1.600" /><circle cx="4" cy="32" r="8" fill="#6fa565" /><circle cx="96" cy="29" r="9" fill="#6fa565" /></>}
        {place === 'rock' && <path d="M-2 66V56l14-2 20 1 24-2 22 2 24 0v11z" fill="#b9b3cc" />}
        {place === 'cloud' && <><path d="M0 43h100v23H0z" fill={glow} /><g fill="#fff">{[[8, 58, 14], [26, 60, 12], [44, 59, 13], [62, 60, 12], [80, 58, 14], [97, 59, 12]].map(([x, y, s]) => <circle key={x} cx={x} cy={y + 5} r={s} />)}</g></>}
        {place === 'harbour' && <><path d="M0 55h100v11H0z" fill="#cf9a66" /><path d="M0 55h100M0 59h100M0 63h100M14 55v4M38 55v4M66 55v4M90 55v4M26 59v4M52 59v4M80 59v4" stroke="#a5744a" strokeWidth=".5" /></>}
      </>}
    </svg>
  )
}
export const Waves = ({ time }: { time: Time }) => <svg className="tale-waves" viewBox="0 0 100 14" preserveAspectRatio="none" aria-hidden><path className="swell" d="M-6 14V6q4-4 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0 8 0v8z" fill={time === 'night' ? '#4c5cae' : time === 'dusk' ? '#a79fe0' : '#9ad6e8'} /></svg>
