import { useReducer } from 'react'

const start = { past: [], text: '', future: [] }

// Two stacks: what you did, and what you took back.
export function history(state, action) {
  const { past, text, future } = state
  if (action.type === 'type') return { past: [...past, text], text: action.text, future: [] }
  if (action.type === 'undo' && past.length > 0) {
    return { past: past.slice(0, -1), text: past.at(-1), future: [...future, text] }
  }
  if (action.type === 'redo' && future.length > 0) {
    return { past: [...past, text], text: future.at(-1), future: future.slice(0, -1) }
  }
  return state
}

export function Editor() {
  const [{ past, text, future }, send] = useReducer(history, start)
  return (
    <>
      <label>
        Story
        <textarea value={text} onChange={(e) => send({ type: 'type', text: e.target.value })} />
      </label>
      <button disabled={past.length === 0} onClick={() => send({ type: 'undo' })}>Undo</button>
      <button disabled={future.length === 0} onClick={() => send({ type: 'redo' })}>Redo</button>
    </>
  )
}
