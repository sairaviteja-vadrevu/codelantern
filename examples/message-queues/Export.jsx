import { useEffect, useState } from 'react'

// The server answers the POST at once with a job id.
// Then we ask now and then if the file is ready.
export function Export() {
  const [job, setJob] = useState(null) // { id, state, url }
  const [error, setError] = useState('')
  const busy = job?.state === 'waiting'

  async function start() {
    setError('')
    try {
      const res = await fetch('/exports', { method: 'POST' })
      if (!res.ok) throw new Error()
      setJob(await res.json())
    } catch {
      setError('That did not start. Please try again.')
    }
  }

  useEffect(() => {
    if (!busy) return
    const timer = setInterval(async () => {
      try {
        const res = await fetch(`/exports/${job.id}`)
        if (res.ok) setJob(await res.json())
      } catch {
        // no network for a moment: the next round asks again
      }
    }, 2000)
    return () => clearInterval(timer)
  }, [busy, job?.id])

  return (
    <section>
      <button onClick={start} disabled={busy}>Export my data</button>
      <p role="status">
        {busy && 'Working on it. You can keep using the page.'}
        {job?.state === 'failed' && 'That went wrong. Please try again.'}
        {job?.state === 'ready' && <a href={job.url}>Download your file</a>}
        {error}
      </p>
    </section>
  )
}
