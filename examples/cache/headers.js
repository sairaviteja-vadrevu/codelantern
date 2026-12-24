import express from 'express'

const app = express()

// Built files have a hash in their name, like app.3f9a1c.js.
// A new version gets a new name, so the old one can be kept for a year.
app.use('/assets', express.static('dist/assets', {
  immutable: true,
  maxAge: '1y',
}))

// The same for everyone. The browser keeps it for 1 minute, the CDN for 10.
app.get('/api/menu', (req, res) => {
  res.set('Cache-Control', 'public, max-age=60, s-maxage=600')
  res.json([{ name: 'Mug', price: 12 }])
})

// Private to one person, so nobody may keep a copy
app.get('/api/me', (req, res) => {
  res.set('Cache-Control', 'no-store')
  res.json({ name: 'Asha' })
})

app.listen(process.env.PORT ?? 3000)
