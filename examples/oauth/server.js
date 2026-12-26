import { randomBytes } from 'node:crypto'
import express from 'express'
import { begin, finish } from './provider.js'

const safe = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' }
const random = () => randomBytes(32).toString('base64url')
const cookie = (req, name) => new RegExp(`(?:^|; )${name}=([^;]*)`).exec(req.headers.cookie ?? '')?.[1]
// Use a database in a real app, and Redis for the two others
const users = new Map(), waiting = new Map(), sessions = new Map()

const app = express()

app.get('/login', (req, res) => {
  const { url, saved } = begin(), key = random()
  waiting.set(key, { ...saved, until: Date.now() + 600_000 })
  res.cookie('waiting', key, { ...safe, maxAge: 600_000 }) // ties this login to this browser
  res.redirect(url)
})

app.get('/callback', async (req, res) => {
  const key = cookie(req, 'waiting'), saved = waiting.get(key)
  waiting.delete(key) // works once
  if (!saved || saved.until < Date.now() || typeof req.query.code !== 'string') {
    return res.status(400).json({ error: 'Please start the login again' })
  }
  let who
  try {
    who = await finish(req.query.code, req.query.state, saved)
  } catch (err) {
    console.error(err.message)
    return res.status(400).json({ error: 'The login did not work' })
  }
  // `sub` never changes. An email address can, and can even go to somebody else.
  const user = users.get(who.sub) ?? { id: users.size + 1 }
  users.set(who.sub, Object.assign(user, { name: who.name, email: who.email }))

  const badge = random() // from here on, it is a normal session
  sessions.set(badge, { user, until: Date.now() + 3_600_000 })
  res.cookie('badge', badge, { ...safe, maxAge: 3_600_000 }).clearCookie('waiting', safe).redirect(303, '/me')
})

app.get('/me', (req, res) => {
  const session = sessions.get(cookie(req, 'badge'))
  if (!session || session.until < Date.now()) return res.status(401).json({ error: 'Log in first' })
  res.json(session.user)
})

app.listen(process.env.PORT ?? 3000)
