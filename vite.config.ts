import { createHash } from 'node:crypto'
import { createReadStream, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

/** Python for the browser, served from this site. The version is in the address, so it can be cached for good. */
const from = new URL('./node_modules/pyodide/', import.meta.url)
const base = `/python/${JSON.parse(readFileSync(new URL('package.json', from), 'utf8')).version}/`
const files: Record<string, string> = { 'pyodide.mjs': 'text/javascript', 'pyodide.asm.mjs': 'text/javascript', 'pyodide.asm.wasm': 'application/wasm', 'python_stdlib.zip': 'application/zip', 'pyodide-lock.json': 'application/json' }
const python: Plugin = {
  name: 'python',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = req.url?.split('?')[0] ?? ''
      const type = path.startsWith(base) && files[path.slice(base.length)]
      if (!type) return next()
      res.setHeader('Content-Type', type)
      createReadStream(new URL(path.slice(base.length), from)).pipe(res)
    })
  },
  generateBundle() {
    for (const f of Object.keys(files)) this.emitFile({ type: 'asset', fileName: base.slice(1) + f, source: readFileSync(new URL(f, from)) })
  },
}

/** Writes dist/sw.js, which keeps the site on the reader's device. It lists every built file, and its version changes with them. */
const offline: Plugin = {
  name: 'offline',
  apply: 'build',
  writeBundle({ dir }) {
    const hash = createHash('sha256'), light: string[] = ['/'], heavy: string[] = []
    const source = readFileSync(new URL('./src/sw.js', import.meta.url), 'utf8')
    for (const f of readdirSync(dir!, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`.slice(dir!.length)).sort()) {
      if (['/_redirects', '/sw.js'].includes(f)) continue
      hash.update(f).update(readFileSync(dir + f))
      if (f.startsWith('/python/') || /\.(wasm|data)$|\/o200k_base/.test(f)) heavy.push(f)
      else if (f !== '/index.html') light.push(f)
    }
    hash.update(source)
    writeFileSync(`${dir}/sw.js`, source.replace('__VERSION__', hash.digest('hex').slice(0, 12)).replace('__FILES__', JSON.stringify(light)).replace('__HEAVY__', JSON.stringify(heavy)))
  },
}

export default defineConfig({ plugins: [react(), python, offline], define: { __PYTHON__: JSON.stringify(base) }, worker: { format: 'es' }, optimizeDeps: { exclude: ['@electric-sql/pglite', '@electric-sql/pglite-pgvector'], include: ['mingo'] }, build: { chunkSizeWarningLimit: 900 } })
