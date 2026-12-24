import { useEffect, useRef } from 'react'

export function Confirm({ open, question, onYes, onClose }) {
  const box = useRef(null)

  useEffect(() => {
    // showModal keeps Tab inside and makes Escape work
    if (open) box.current.showModal()
    else box.current.close()
  }, [open])

  return (
    <dialog ref={box} aria-labelledby="question" onClose={onClose}>
      <h2 id="question">{question}</h2>
      <button onClick={onClose}>No, keep it</button>
      <button onClick={onYes}>Yes, delete it</button>
    </dialog>
  )
}
