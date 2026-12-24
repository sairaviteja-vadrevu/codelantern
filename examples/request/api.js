export async function getProduct(id) {
  let res
  try {
    res = await fetch(`/api/products/${id}`, {
      signal: AbortSignal.timeout(5000), // give up after 5 seconds
    })
  } catch (err) {
    // No answer at all
    if (err.name === 'TimeoutError') throw new Error('The server took too long')
    throw new Error('Could not reach the server')
  }

  // An answer came back, but it may not be a good one
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`The server had a problem (${res.status})`)

  return res.json()
}
