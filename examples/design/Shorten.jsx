import { useActionState } from 'react'

async function shorten(previous, form) {
  try {
    const res = await fetch('/api/links', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: form.get('url') }),
    })
    const body = await res.json()
    return res.ok ? { link: `${location.origin}/${body.code}` } : { error: body.error }
  } catch {
    return { error: 'Could not reach the server. Try again.' }
  }
}

export function Shorten() {
  const [result, action, isPending] = useActionState(shorten, {})

  return (
    <form action={action}>
      <label>
        Long link
        <input name="url" type="url" required />
      </label>
      <button disabled={isPending}>{isPending ? 'Shortening' : 'Shorten'}</button>
      {result.link && <p>Your link: <a href={result.link}>{result.link}</a></p>}
      {result.error && <p role="alert">{result.error}</p>}
    </form>
  )
}
