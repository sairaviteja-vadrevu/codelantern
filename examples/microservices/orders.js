import express from 'express'
import { breaker } from './breaker.js'

const STOCK_URL = process.env.STOCK_URL ?? 'http://localhost:3002'

const askStock = breaker(async (id) => {
  const res = await fetch(`${STOCK_URL}/items/${encodeURIComponent(id)}`, {
    signal: AbortSignal.timeout(500), // never wait forever
  })
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Stock said ${res.status}`)
  return res.json()
})

const app = express()

app.get('/product/:id', async (req, res) => {
  let left
  try {
    const item = await askStock(req.params.id)
    if (!item) return res.status(404).json({ error: 'No such product' })
    left = item.left
  } catch (err) {
    // Stock is down. Show the page anyway, just without the number.
    console.error('Stock:', err.message)
    left = 'unknown'
  }
  res.json({ id: req.params.id, left })
})

app.listen(process.env.PORT ?? 3001)
