let access = null // only in memory. After a reload, the cookie gets us a new one
let asking = null

// Ten calls may find out at the same time that the token is old. Ask only once.
function refresh() {
  asking ??= fetch('/session/refresh', { method: 'POST' })
    .then(async (res) => { access = res.ok ? (await res.json()).access : null })
    .finally(() => { asking = null })
  return asking
}

export async function logIn(name, password) {
  const res = await fetch('/session', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, password }),
  })
  const body = await res.json()
  if (!res.ok) throw new Error(body.error)
  access = body.access
}

export async function logOut() {
  access = null
  await fetch('/session', { method: 'DELETE' })
}

/** Like fetch, with the token. When it is too old, it gets a new one and tries again. */
export async function call(path, options = {}) {
  const send = () => fetch(path, { ...options, headers: { ...options.headers, Authorization: `Bearer ${access}` } })
  if (!access) await refresh()
  let res = await send()
  if (res.status === 401) {
    await refresh()
    if (access) res = await send()
  }
  return res
}
