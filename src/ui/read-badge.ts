/** Reads a JWT and checks its seal with the practice secret. All of it happens in this browser. */
export const secret = 'moonwell'
export const badges: [name: string, token: string][] = [
  ['A good one', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJtaXJhIiwicm9sZSI6InB1cGlsIiwiZXhwIjo0MTAyNDQ0ODAwfQ.YioXXsOT_UYXnnKebHHVrvOuLaQsC-wbLA4bQkC4mts'],
  ['Changed', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJtaXJhIiwicm9sZSI6InRlYWNoZXIiLCJleHAiOjQxMDI0NDQ4MDB9.YioXXsOT_UYXnnKebHHVrvOuLaQsC-wbLA4bQkC4mts'],
  ['Too old', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJtaXJhIiwicm9sZSI6InB1cGlsIiwiZXhwIjoxNzY3MjI1NjAwfQ.3WvJUQik1bJJsCxBBi2mxiJ27aSstoiLxvPriZcFAlc'],
  ['No seal', 'eyJhbGciOiJub25lIn0.eyJzdWIiOiJtaXJhIiwicm9sZSI6InRlYWNoZXIiLCJleHAiOjQxMDI0NDQ4MDB9.'],
]
export type Read = { head?: string; facts?: string; seal: 'fits' | 'broken' | 'none'; until?: Date; late: boolean }

const bytes = (t: string) => Uint8Array.from(atob(t.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))
const json = (t: string): Record<string, unknown> | undefined => {
  try {
    const v = JSON.parse(new TextDecoder().decode(bytes(t)))
    return v && typeof v === 'object' ? v : undefined
  } catch { return undefined }
}
const show = (v?: object) => v && JSON.stringify(v, null, 2)

export async function read(token: string, now = Date.now()): Promise<Read> {
  const [h = '', f = '', s = ''] = token.split('.'), head = json(h), facts = json(f)
  const until = typeof facts?.exp === 'number' ? new Date(facts.exp * 1000) : undefined
  let seal: Read['seal'] = s && token.split('.').length === 3 ? 'broken' : 'none'
  if (seal === 'broken' && head?.alg === 'HS256') {
    const text = new TextEncoder()
    const key = await crypto.subtle.importKey('raw', text.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['verify'])
    try { if (await crypto.subtle.verify('HMAC', key, bytes(s), text.encode(`${h}.${f}`))) seal = 'fits' } catch { /* not even Base64 */ }
  }
  return { head: show(head), facts: show(facts), seal, until: until && !isNaN(+until) ? until : undefined, late: !!until && +until <= now }
}
