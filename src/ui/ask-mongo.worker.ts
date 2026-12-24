import type { Job, Reply } from './ask'
import { askMongo } from './ask-mongo'

onmessage = ({ data }: MessageEvent<Job>) => {
  const send = (reply: Reply) => postMessage({ id: data.id, reply })
  send({ type: 'ready' })
  try { send(askMongo(data.code, data.ask)) } catch (e) { send({ type: 'error', message: e instanceof Error ? `${e.name === 'Error' ? '' : `${e.name}: `}${e.message}` : String(e) }) }
}
