import { useEffect, useState } from 'react'

// Without this, typing "stars" sends five requests. With it, one.
export function Search() {
  const [text, setText] = useState('')
  const [found, setFound] = useState([])
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!text.trim()) return setFound([])
    const stop = new AbortController()

    // Wait until the person stops typing for a moment
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(text)}`, { signal: stop.signal })
        if (res.status === 429) {
          const wait = res.headers.get('Retry-After') ?? 'a few'
          return setNote(`That was a lot of searching. Try again in ${wait} seconds.`)
        }
        if (!res.ok) throw new Error()
        setFound(await res.json())
        setNote('')
      } catch (err) {
        if (err.name !== 'AbortError') setNote('The search did not work. Try again.')
      }
    }, 300)

    // A new letter: forget the old search
    return () => { clearTimeout(timer); stop.abort() }
  }, [text])

  return (
    <search>
      <label>Search <input value={text} onChange={(e) => setText(e.target.value)} /></label>
      <p role="status">{note}</p>
      <ul>{found.map((name) => <li key={name}>{name}</li>)}</ul>
    </search>
  )
}
