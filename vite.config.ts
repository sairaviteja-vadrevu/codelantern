import { createReadStream, readFileSync } from 'node:fs'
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

export default defineConfig({ plugins: [react(), python], define: { __PYTHON__: JSON.stringify(base) }, worker: { format: 'es' }, optimizeDeps: { exclude: ['@electric-sql/pglite'], include: ['mingo'] }, build: { chunkSizeWarningLimit: 900 } })
