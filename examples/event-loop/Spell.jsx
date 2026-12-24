import { useEffect, useState } from 'react'

export function Spell({ id }) {
  const [spell, setSpell] = useState(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const stop = new AbortController()
    setSpell(null)
    setFailed(false)

    async function load() {
      try {
        const res = await fetch(`/api/spells/${id}`, { signal: stop.signal })
        if (!res.ok) throw new Error(`Status ${res.status}`)
        const data = await res.json()
        if (!stop.signal.aborted) setSpell(data)
      } catch {
        if (!stop.signal.aborted) setFailed(true)
      }
    }
    load()

    // A new id came: the old answer must not win any more
    return () => stop.abort()
  }, [id])

  if (failed) return <p role="alert">That did not work. Try again.</p>
  if (!spell) return <p>Loading…</p>
  return <h2>{spell.name}</h2>
}
