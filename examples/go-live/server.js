import express from 'express'

const app = express()

app.get('/', (req, res) => res.send('Hello'))
app.get('/health', (req, res) => res.json({ ok: true }))

// Only Nginx, on this same machine, needs to reach the app
const host = process.env.HOST ?? '127.0.0.1'
const server = app.listen(process.env.PORT ?? 3000, host)

// systemd and Docker send SIGTERM before they stop your app
process.on('SIGTERM', () => {
  console.log('Finishing the last requests')
  server.close(() => process.exit(0)) // take no new ones, finish the rest
  setTimeout(() => process.exit(1), 10_000).unref() // but never hang
})
