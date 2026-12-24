import express from 'express'
import { createClient } from 'redis'
import { findProduct, savePrice } from './db.js'

const app = express()
app.use(express.json())

const redis = createClient({ url: process.env.REDIS_URL })
redis.on('error', (err) => console.error('Redis:', err.message))
await redis.connect()

app.get('/api/products/:id', async (req, res) => {
  const key = `product:${req.params.id}`

  // 1. Look on the shelf first
  const copy = await redis.get(key)
  if (copy) return res.set('X-Cache', 'HIT').json(JSON.parse(copy))

  // 2. Not there, so ask the database
  const product = await findProduct(req.params.id)
  if (!product) return res.status(404).json({ error: 'No such product' })

  // 3. Leave a copy for the next person, for 60 seconds
  await redis.set(key, JSON.stringify(product), { EX: 60 })
  res.set('X-Cache', 'MISS').json(product)
})

app.put('/api/products/:id/price', async (req, res) => {
  const product = await savePrice(req.params.id, req.body.price)

  // The original changed, so throw the old copy away
  await redis.del(`product:${req.params.id}`)
  res.json(product)
})

app.listen(process.env.PORT ?? 3000)
