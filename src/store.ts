import { useSyncExternalStore } from 'react'
import type { WorkStory } from './data/skills'

export type Lang = 'js' | 'py'

type Progress = {
  /** the backend language the reader wants to see */
  lang: Lang

  /** furthest step index seen, per hop */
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

const KEY = 'ten-hops:progress'
const empty: Progress = { lang: 'py', seen: {}, did: [], answers: {}, code: {}, can: [], asked: [], stories: [] }

function load(): Progress {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (!p || typeof p !== 'object') return empty
    return {
      lang: p.lang === 'js' ? 'js' : 'py',
      seen: p.seen && typeof p.seen === 'object' ? p.seen : {},
      did: Array.isArray(p.did) ? p.did : [],
      answers: p.answers && typeof p.answers === 'object' ? p.answers : {},
      code: p.code && typeof p.code === 'object' ? p.code : {},
      can: Array.isArray(p.can) ? p.can : [],
      asked: Array.isArray(p.asked) ? p.asked : [],
      stories: Array.isArray(p.stories) ? p.stories : [],
    }
  } catch {
    return empty
  }
}

let state = load()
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
export const resetAll = () => set({ ...empty, lang: state.lang })

export const isDone = (p: Progress, slug: string, steps: number, questions: number) =>
  (p.seen[slug] ?? -1) >= steps - 1 &&
  Array.from({ length: questions }, (_, i) => p.answers[`${slug}/${i}`]).every((a) => a !== undefined)
