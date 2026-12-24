import express from 'express'
import { ipKeyGenerator, rateLimit } from 'express-rate-limit'

const app = express()
app.set('trust proxy', 1) // one load balancer in front: use the real caller's address
app.use(express.json())

const error = { error: 'Too many requests. Please wait a moment.' }

// Everybody: 100 requests a minute
app.use('/api', rateLimit({ windowMs: 60_000, limit: 100, message: error }))

// Login: 5 wrong tries in 15 minutes, for each address and name together
const loginLimit = rateLimit({
  windowMs: 15 * 60_000,
  limit: 5,
  message: error,
  skipSuccessfulRequests: true, // only wrong tries count
  keyGenerator: (req) => `${ipKeyGenerator(req.ip)}/${String(req.body?.name).toLowerCase()}`,
})

app.get('/api/stars', (req, res) => res.json(['Vega', 'Altair']))

app.post('/login', loginLimit, (req, res) => {
  // Your real password check goes here
  if (req.body?.password !== 'letters-with-wings') {
    return res.status(401).json({ error: 'Wrong name or password' })
  }
  res.json({ ok: true })
})

app.listen(process.env.PORT ?? 3000)
