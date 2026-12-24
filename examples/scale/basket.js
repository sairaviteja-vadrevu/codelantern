import { RedisStore } from 'connect-redis'
import express from 'express'
import session from 'express-session'
import { createClient } from 'redis'

const redis = createClient({ url: process.env.REDIS_URL })
redis.on('error', (err) => console.error('Redis:', err.message))
await redis.connect()

const app = express()
app.set('trust proxy', 1) // we sit behind one load balancer
app.use(express.json())

app.use(session({
  store: new RedisStore({ client: redis }), // not in this server's memory
  secret: process.env.SESSION_SECRET, // the same on every server
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' },
}))

app.post('/basket', (req, res) => {
  req.session.basket = [...(req.session.basket ?? []), req.body.item]
  res.json(req.session.basket)
})

app.get('/basket', (req, res) => res.json(req.session.basket ?? []))

app.listen(process.env.PORT ?? 3000)
