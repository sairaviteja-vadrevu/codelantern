/** PostgreSQL itself, in the browser. It is loaded once, then used again for every query. */
import { PGlite } from '@electric-sql/pglite'
import { vector } from '@electric-sql/pglite-pgvector'
import type { Job, Reply } from './ask'
import { askSql, type Db } from './ask-sql'

const db = PGlite.create({ extensions: { vector } })
db.catch(() => {})
onmessage = async ({ data }: MessageEvent<Job>) => {
  const send = (reply: Reply) => postMessage({ id: data.id, reply })
  let pg
  try { pg = await db } catch { return send({ type: 'missing' }) }
  send({ type: 'ready' })
  try { send(await askSql(pg as unknown as Db, data.code, data.ask, data.big, data.onShelf)) } catch (e) {
    const { message, hint } = e as Error & { hint?: string }
    send({ type: 'error', message: [message, hint].filter(Boolean).join('. ') })
  }
}
