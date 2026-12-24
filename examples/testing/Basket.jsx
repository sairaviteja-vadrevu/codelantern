import { useState } from 'react'

export function Basket() {
  const [note, setNote] = useState('')

  async function buy() {
    setNote('One moment…')
    try {
      const res = await fetch('/api/orders', { method: 'POST' })
      setNote(res.ok ? 'Thank you!' : 'That did not work. Try again.')
    } catch {
      setNote('You seem to be offline. Try again.')
    }
  }

  return (
    <section>
      <button onClick={buy}>Buy</button>
      <p role="status">{note}</p>
    </section>
  )
}
