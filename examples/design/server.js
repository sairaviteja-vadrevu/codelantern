import express from 'express'
import { nanoid } from 'nanoid'
import * as store from './store.js'

const app = express()
app.use(express.json())

app.post('/api/links', async (req, res) => {
  const url = URL.parse(String(req.body?.url))
  if (!url || !['http:', 'https:'].includes(url.protocol)) {
    return res.status(400).json({ error: 'That is not a web address' })
  }
  const code = nanoid(8) // random, so nobody can guess the next one
  await store.saveLink(code, url.href)
  res.status(201).json({ code })
})

// Clicks wait here, so nobody waits for them to be saved
const clicks = new Map()

app.get('/:code', async (req, res) => {
  const { code } = req.params
  const url = await store.findLink(code)
  if (!url) return res.status(404).send('No such link')

  clicks.set(code, (clicks.get(code) ?? 0) + 1)
  res.redirect(302, url) // 301 would be remembered, and we would stop seeing clicks
})

// Once a second, write them all in one go
setInterval(async () => {
  if (clicks.size === 0) return
  const batch = [...clicks]
  clicks.clear()
  try {
    await store.addClicks(batch)
  } catch (err) {
    console.error(err)
    for (const [code, n] of batch) clicks.set(code, (clicks.get(code) ?? 0) + n) // keep them for next time
  }
}, 1000)

app.listen(process.env.PORT ?? 3000)
