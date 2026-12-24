import express from 'express'
import pino from 'pino'
import client from 'prom-client'

const app = express()
const log = pino()

const duration = new client.Histogram({
  name: 'http_request_seconds',
  help: 'How long requests take',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.01, 0.05, 0.1, 0.3, 1, 3],
})

app.use((req, res, next) => {
  const stop = duration.startTimer()
  res.on('finish', () => {
    // Use the pattern, /users/:id, not the real address with every id in it
    const route = req.route?.path ?? 'unknown'
    const seconds = stop({ method: req.method, route, status: res.statusCode })
    log.info({ method: req.method, route, status: res.statusCode, seconds }, 'request')
  })
  next()
})

app.get('/users/:id', (req, res) => res.json({ id: req.params.id }))

// Prometheus collects the numbers from here. Keep this off the public internet.
app.get('/metrics', async (req, res) => {
  res.type(client.register.contentType).send(await client.register.metrics())
})

app.listen(process.env.PORT ?? 3000)
