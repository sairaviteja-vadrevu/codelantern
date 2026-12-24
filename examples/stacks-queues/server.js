import express from 'express'
import { Jobs } from './jobs.js'

const wait = (ms) => new Promise((done) => setTimeout(done, ms))

const emails = new Jobs(async (address) => {
  await wait(200) // pretend that sending takes a while
  console.log('Sent to', address)
})

const app = express()
app.use(express.json())

app.post('/welcome', (req, res) => {
  const email = req.body?.email
  if (typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ error: 'Send an email address' })
  }
  emails.add(email)
  res.status(202).json({ ok: true }) // 202: I have it, and I will do it soon
})

app.listen(process.env.PORT ?? 3000)
