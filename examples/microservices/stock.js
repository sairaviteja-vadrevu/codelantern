import express from 'express'

// A small app with one job: it knows how many of each thing we have.
// Only this app may touch this data. Everybody else has to ask.
const stock = new Map([['lantern', 3], ['cloak', 0]])

const app = express()

app.get('/items/:id', (req, res) => {
  const left = stock.get(req.params.id)
  if (left === undefined) return res.status(404).json({ error: 'No such item' })
  res.json({ id: req.params.id, left })
})

app.listen(process.env.PORT ?? 3002)
