import { useSyncExternalStore } from 'react'
import type { WorkStory } from './data/skills'

export type Lang = 'js' | 'py'
export type First = 'story' | 'code'

export type Progress = {
  /** the backend language the reader wants to see */
  lang: Lang

  /** what every topic page starts with */
  first: First
  /** the reader has started the backend path */
  path: boolean
  /** interview questions put off, with the day they come back */
  later: Record<string, string>
  /** furthest step reached with a machine, per topic */
  seen: Record<string, number>
  /** completed challenge ids, as "slug/id" */
  did: string[]
  /** chosen quiz answers, as "slug/questionIndex" */
  answers: Record<string, number>
  /** the reader's own code, by problem */
  code: Record<string, string>
  /** true statements in the skills check, as "skill/0" to "skill/2" */
  can: string[]
  /** skills the reader has answered */
  asked: string[]
  /** the reader's own work, told in four parts */
  stories: WorkStory[]
}

// The site's first name. Changing it would lose everybody's progress
const KEY = 'ten-hops:progress'
const empty: Progress = { lang: 'py', first: 'story', path: false, later: {}, seen: {}, did: [], answers: {}, code: {}, can: [], asked: [], stories: [] }

const words = (x: unknown): string[] => (Array.isArray(x) ? x.filter((w) => typeof w === 'string') : [])
const dict = <T,>(x: unknown, kind: 'string' | 'number') => Object.fromEntries(Object.entries(x && typeof x === 'object' ? x : {}).filter(([, v]) => typeof v === kind)) as Record<string, T>

/** Reads saved progress, and drops anything that is not what we expect. Null when it is not ours. */
export function read(text: string | null): Progress | null {
  try {
    const p = JSON.parse(text ?? 'null')
    if (!p || typeof p !== 'object' || !Array.isArray(p.did)) return null
    return {
      lang: p.lang === 'js' ? 'js' : 'py',
      first: p.first === 'code' ? 'code' : 'story',
      path: p.path === true,
      later: dict(p.later, 'string'),
      seen: dict(p.seen, 'number'),
      did: words(p.did),
      answers: dict(p.answers, 'number'),
      code: dict(p.code, 'string'),
      can: words(p.can),
      asked: words(p.asked),
      stories: (Array.isArray(p.stories) ? p.stories : []).filter((s: WorkStory) => s && [s.id, s.made, s.hard, s.did, s.changed].every((x) => typeof x === 'string')),
    }
  } catch {
    return null
  }
}

const stored = () => { try { return localStorage.getItem(KEY) } catch { return null } }
let state = read(stored()) ?? empty
const subs = new Set<() => void>()

function set(next: Progress) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* private mode: progress lasts for this visit only */
  }
  subs.forEach((f) => f())
}

export const useProgress = () =>
  useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => state,
  )

export const markSeen = (slug: string, step: number) => {
  if ((state.seen[slug] ?? -1) < step) set({ ...state, seen: { ...state.seen, [slug]: step } })
}
export const markDid = (slug: string, id: string) => {
  const k = `${slug}/${id}`
  if (!state.did.includes(k)) set({ ...state, did: [...state.did, k] })
}
export const startPath = () => { if (!state.path) set({ ...state, path: true }) }
export const skip = (ids: string[]) => set({ ...state, did: [...new Set([...state.did, ...ids.map((id) => `skip/${id}`)])] })
export const unskip = (id: string) => set({ ...state, did: state.did.filter((x) => x !== `skip/${id}`) })
export const answer = (slug: string, q: number, choice: number) =>
  set({ ...state, answers: { ...state.answers, [`${slug}/${q}`]: choice } })
export const clearQuiz = (slug: string) =>
  set({
    ...state,
    answers: Object.fromEntries(Object.entries(state.answers).filter(([k]) => !k.startsWith(slug + '/'))),
  })
export const saveCode = (fn: string, text?: string) => {
  const { [fn]: _, ...rest } = state.code
  set({ ...state, code: text === undefined ? rest : { ...rest, [fn]: text } })
}
export const setCan = (id: string, on: boolean) => set({ ...state, can: on ? [...new Set([...state.can, id])] : state.can.filter((x) => x !== id) })
export const markAsked = (slug: string) => { if (!state.asked.includes(slug)) set({ ...state, asked: [...state.asked, slug] }) }
export const saveStory = (s: WorkStory) => set({ ...state, stories: state.stories.some((x) => x.id === s.id) ? state.stories.map((x) => (x.id === s.id ? s : x)) : [...state.stories, s] })
export const dropStory = (id: string) => set({ ...state, stories: state.stories.filter((x) => x.id !== id) })
export const setLang = (lang: Lang) => set({ ...state, lang })
export const setFirst = (first: First) => set({ ...state, first })
export const resetAll = () => set({ ...empty, lang: state.lang, first: state.first })

/** Days as text, such as 2027-01-31, so they can be compared */
export const day = (plus = 0) => { const d = new Date(); d.setDate(d.getDate() + plus); return d.toLocaleDateString('sv') }
export const putOff = (id: string) => set({ ...state, later: { ...state.later, [id]: day(1) } })
export const bringBack = (ids: string[]) => set({ ...state, later: { ...state.later, ...Object.fromEntries(ids.map((id) => [id, day()])) } })

export const backup = () => JSON.stringify(state, null, 1)
export const restore = (p: Progress) => set(p)
