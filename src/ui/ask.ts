/** Checks a reader's query. No worker and no page in here, so the tests can use it too. */
import type { Ask } from '../data/queries'

export type Shown = { cols: string[]; rows: string[][] } | { docs: string[] }
export type Answer = { type: 'answer'; /** null when there was nothing to check */ ok: boolean | null; mine: Shown | null; want?: Shown; note?: string; plan?: string }
export type Reply = { type: 'ready' } | { type: 'missing' } | { type: 'error'; message: string; /** it ran for too long */ stopped?: true } | Answer
export type Job = { id: number; code: string; ask?: Ask; big?: boolean; onShelf?: boolean }

const size = (s: Shown) => ('docs' in s ? s.docs : s.rows).length
const lines = (s: Shown) => ('docs' in s ? s.docs : s.rows.map((r) => JSON.stringify(r)))
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x, i) => x === b[i])

/** Compares what the reader got with what the solution gets */
export function judge(mine: Shown | null, want: Shown, ordered = false): { ok: boolean; note?: string } {
  if (!mine) return { ok: false, note: 'Your query ran, but it gave no rows back.' }
  if ('cols' in mine && 'cols' in want && mine.cols.length !== want.cols.length) return { ok: false, note: `You show ${mine.cols.length} ${mine.cols.length === 1 ? 'column' : 'columns'}. The answer has ${want.cols.length}.` }
  const a = lines(mine), b = lines(want)
  if (same(a, b)) return { ok: true }
  if (same([...a].sort(), [...b].sort())) return ordered ? { ok: false, note: 'These are the right rows, but in the wrong order.' } : { ok: true }
  if (size(mine) !== size(want)) return { ok: false, note: `You have ${size(mine)}. The answer has ${size(want)}.` }
  return { ok: false }
}
export const byHand = 'Right for this school. But when we added more pupils, it was wrong. Did you write down something that can change?'
/** Writes a document the way people type it */
export const show = (v: unknown): string =>
  Array.isArray(v) ? `[${v.map(show).join(', ')}]`
  : v instanceof Date ? `ISODate('${v.toISOString()}')`
  : v && typeof v === 'object' ? (Object.keys(v).length ? `{ ${Object.entries(v).map(([k, x]) => `${/^[\w$]+$/.test(k) ? k : `'${k}'`}: ${show(x)}`).join(', ')} }` : '{}')
  : typeof v === 'string' ? `'${v}'` : String(v)
