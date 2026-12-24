import express from 'express'

let nextId = 4
const stories = new Map([
  [1, { id: 1, title: 'The lost star' }],
  [2, { id: 2, title: 'The boy in the dark cloak' }],
  [3, { id: 3, title: 'The letter that flew' }],
])

const app = express()
app.use(express.json())

// Read many, a page at a time
app.get('/v1/stories', (req, res) => {
  const after = Number(req.query.after ?? 0)
  if (!Number.isInteger(after)) return res.status(400).json({ error: 'after must be a number' })
  const found = [...stories.values()].filter((s) => s.id > after).slice(0, 3)
  const page = found.slice(0, 2)
  res.json({ stories: page, next: found.length > 2 ? page.at(-1).id : null })
})

// Read one
app.get('/v1/stories/:id', (req, res) => {
  const story = stories.get(Number(req.params.id))
  if (!story) return res.status(404).json({ error: 'There is no such story' })
  res.json(story)
})

// Add one
app.post('/v1/stories', (req, res) => {
  const title = req.body?.title
  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'A story needs a title' })
  }
  const story = { id: nextId++, title: title.trim() }
  stories.set(story.id, story)
  res.status(201).location(`/v1/stories/${story.id}`).json(story)
})

// Remove one. Asking twice does no harm.
app.delete('/v1/stories/:id', (req, res) => {
  stories.delete(Number(req.params.id))
  res.status(204).end()
})

app.listen(process.env.PORT ?? 3000)
