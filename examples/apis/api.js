// The only file in your app that knows the addresses
const base = '/v1'

async function call(path, options) {
  const res = await fetch(base + path, options)
  if (res.status === 204) return null // it worked, and there is nothing to read
  const body = await res.json().catch(() => null)
  if (!res.ok) throw new Error(body?.error ?? `The server said ${res.status}`)
  return body
}

export const listStories = (after = 0) => call(`/stories?after=${after}`)
export const getStory = (id) => call(`/stories/${id}`)
export const removeStory = (id) => call(`/stories/${id}`, { method: 'DELETE' })
export const addStory = (title) => call('/stories', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ title }),
})
