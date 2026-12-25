/** Runs a reader's own code away from the page, so an endless loop cannot freeze it. */
import type { Case } from '../data/algorithms/problems'

export type Job = { code: string; fn: string; cases: Case[] }
export type Reply = { type: 'case'; i: number; ok: boolean; got: string; logs: string[] } | { type: 'error'; i: number; message: string; logs: string[]; /** it waited too long for something */ stuck?: boolean } | { type: 'done' }

const show = (v: unknown): string =>
  v === undefined ? 'undefined'
  : typeof v === 'number' ? String(v)
  : Array.isArray(v) ? `[${v.map(show).join(', ')}]`
  : v instanceof Map || v instanceof Set ? `${v.constructor.name} ${show([...v])}`
  : (JSON.stringify(v) ?? String(v))
const short = (s: string) => (s.length > 140 ? `${s.slice(0, 140)}…` : s)

onmessage = ({ data }: MessageEvent<Job>) => {
  const send = (r: Reply) => postMessage(r)
  let logs: string[] = []
  console.log = (...a: unknown[]) => { if (logs.length < 12) logs.push(short(a.map((x) => (typeof x === 'string' ? x : show(x))).join(' '))) }
  let i = -1
  try {
    const solve = new Function(`'use strict';\n${data.code.replace(/^\s*export\s+(default\s+)?/gm, '')}\nreturn typeof ${data.fn} === 'function' ? ${data.fn} : undefined`)()
    if (typeof solve !== 'function') return send({ type: 'error', i, message: `There is no function called ${data.fn}. Keep that name so it can be tested.`, logs }), send({ type: 'done' })
    for (i = 0; i < data.cases.length; i++) {
      logs = []
      const got = show(solve(...data.cases[i].args))
      send({ type: 'case', i, ok: got === show(data.cases[i].want), got: short(got), logs })
    }
  } catch (e) {
    send({ type: 'error', i, message: e instanceof Error ? `${e.name}: ${e.message}` : String(e), logs })
  }
  send({ type: 'done' })
}
