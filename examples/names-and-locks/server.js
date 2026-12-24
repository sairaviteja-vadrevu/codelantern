import { randomUUID } from 'node:crypto'
import cors from 'cors'
import express from 'express'
import helmet from 'helmet'

const app = express()

// Adds safer headers. One tells browsers to always come back over HTTPS.
app.use(helmet())

// The page is on shop.example and this API is on api.shop.example.
// To a browser those are different origins, so say who may read the replies.
app.use(cors({ origin: 'https://shop.example', credentials: true }))

app.post('/login', (req, res) => {
  // Check the password here first, then:
  res.cookie('session', randomUUID(), {
    httpOnly: true, // scripts on the page cannot read it
    secure: true, // only ever sent over HTTPS
    sameSite: 'lax', // not sent along with requests from other sites
    maxAge: 7 * 24 * 60 * 60 * 1000, // one week
  })
  res.json({ ok: true })
})

app.listen(process.env.PORT ?? 3000)
