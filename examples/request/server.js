import express from 'express'

const app = express()
const products = new Map([[1, { id: 1, name: 'Mug', price: 12 }]])

app.get('/api/products/:id', async (req, res) => {
  const id = Number(req.params.id)

  // 400: the question itself makes no sense
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'The id must be a whole number' })

  // 404: a fair question, but there is no such thing
  const product = products.get(id)
  if (!product) return res.status(404).json({ error: 'No such product' })

  // 200: here you go
  res.json(product)
})

app.get('/api/broken', async () => {
  throw new Error('The database password is wrong')
})

// 500: something broke on our side. Log the reason, but do not send it out.
app.use((err, req, res, next) => {
  console.error(err)
  res.status(500).json({ error: 'Something went wrong' })
})

app.listen(process.env.PORT ?? 3000)
