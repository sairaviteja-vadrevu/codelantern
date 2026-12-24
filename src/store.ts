import { useSyncExternalStore } from 'react'

type Progress = {
  /** furthest step index seen, per hop */
  seen: Record<string, number>
  /** completed challenge ids, as "slug/id" */
  did: string[]
  /** chosen quiz answers, as "slug/questionIndex" */
  answers: Record<string, number>
  /** the reader's own code, by problem */
  code: Record<string, string>
}

const KEY = 'ten-hops:progress'
const empty: Progress = { seen: {}, did: [], answers: {}, code: {} }

function load(): Progress {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (!p || typeof p !== 'object') return empty
    return {
      seen: p.seen && typeof p.seen === 'object' ? p.seen : {},
      did: Array.isArray(p.did) ? p.did : [],
      answers: p.answers && typeof p.answers === 'object' ? p.answers : {},
      code: p.code && typeof p.code === 'object' ? p.code : {},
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
export const resetAll = () => set(empty)

export const isDone = (p: Progress, slug: string, steps: number, questions: number) =>
  (p.seen[slug] ?? -1) >= steps - 1 &&
  Array.from({ length: questions }, (_, i) => p.answers[`${slug}/${i}`]).every((a) => a !== undefined)
