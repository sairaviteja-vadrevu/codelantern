// A tiny stand-in for Redis, so the tests need no install. It knows GET, SET with EX, DEL, TTL, INCR, EXPIRE and MULTI.
import net from 'node:net'

export function tinyRedis() {
  const data = new Map()
  const live = (k) => { const v = data.get(k); if (v && v.until <= Date.now()) data.delete(k); return data.get(k) }
  const bulk = (s) => `$${Buffer.byteLength(s)}\r\n${s}\r\n`
  const run = ([cmd, ...a]) => {
    switch (cmd.toUpperCase()) {
      case 'HELLO': return `%2\r\n${bulk('server')}${bulk('redis')}${bulk('proto')}:3\r\n`
      case 'GET': { const v = live(a[0]); return v ? bulk(v.value) : '_\r\n' }
      case 'SET': data.set(a[0], { value: a[1], until: a[2]?.toUpperCase() === 'EX' ? Date.now() + a[3] * 1000 : Infinity }); return '+OK\r\n'
      case 'DEL': return `:${Number(data.delete(a[0]))}\r\n`
      case 'TTL': { const v = live(a[0]); return `:${v ? Math.ceil((v.until - Date.now()) / 1000) : -2}\r\n` }
      case 'INCRBY': case 'INCR': { const v = live(a[0]); const n = Number(v?.value ?? 0) + Number(a[1] ?? 1); data.set(a[0], { value: String(n), until: v?.until ?? Infinity }); return `:${n}\r\n` }
      case 'EXPIRE': { const v = live(a[0]); if (v) v.until = Date.now() + a[1] * 1000; return `:${Number(Boolean(v))}\r\n` }
      default: return '+OK\r\n'
    }
  }
  const server = net.createServer((s) => {
    let buf = '', waiting = null
    s.on('error', () => {})
    s.on('data', (d) => {
      buf += d.toString('latin1')
      for (;;) {
        const head = /^\*(\d+)\r\n/.exec(buf)
        if (!head) return
        let at = head[0].length
        const args = []
        for (let i = 0; i < Number(head[1]); i++) {
          const len = /^\$(\d+)\r\n/.exec(buf.slice(at))
          if (!len || buf.length < at + len[0].length + Number(len[1]) + 2) return
          at += len[0].length
          args.push(Buffer.from(buf.slice(at, at + Number(len[1])), 'latin1').toString())
          at += Number(len[1]) + 2
        }
        buf = buf.slice(at)
        const cmd = args[0].toUpperCase()
        if (cmd === 'MULTI') { waiting = []; s.write('+OK\r\n') }
        else if (cmd === 'EXEC') { s.write(`*${waiting.length}\r\n${waiting.map(run).join('')}`); waiting = null }
        else if (waiting) { waiting.push(args); s.write('+QUEUED\r\n') }
        else s.write(run(args))
      }
    })
  })
  return new Promise((ok) => server.listen(0, '127.0.0.1', () => ok({ server, data, url: `redis://127.0.0.1:${server.address().port}` })))
}
