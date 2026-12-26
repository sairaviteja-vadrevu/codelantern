import { DatabaseSync } from 'node:sqlite'
import express from 'express'

const PORT = process.env.PORT ?? 3000
const SITE = process.env.SITE ?? `http://localhost:${PORT}`
const db = new DatabaseSync(process.env.NOTES_DB ?? 'notes.db')
db.exec('CREATE TABLE IF NOT EXISTS notes (id INTEGER PRIMARY KEY, author TEXT, text TEXT)')

const signs = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
const escape = (text) => text.replace(/[&<>"']/g, (c) => signs[c])

const app = express()
app.disable('x-powered-by')
app.use((req, res, next) => {
  // CSRF: a form on another website sends its own address as Origin
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.headers.origin !== SITE) {
    return res.status(403).json({ error: 'This did not come from our own page' })
  }
  // XSS: even if a bad script gets into the page, the browser will not run it
  res.set('Content-Security-Policy', "default-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'")
  res.set('X-Content-Type-Options', 'nosniff')
  next()
})
app.use(express.urlencoded({ extended: false, limit: '5kb' }))

app.get('/', (req, res) => {
  const { author } = req.query
  // SQL injection: the name goes in as a value, never into the text of the query
  const notes = typeof author === 'string' && author
    ? db.prepare('SELECT author, text FROM notes WHERE author = ? ORDER BY id').all(author)
    : db.prepare('SELECT author, text FROM notes ORDER BY id').all()
  // XSS: `escape` turns < into &lt; so the browser shows it and does not obey it
  const items = notes.map((n) => `<li><b>${escape(n.author)}</b>: ${escape(n.text)}</li>`).join('')
  res.send(`<!doctype html><title>Notes</title><ul>${items}</ul>
<form method="post" action="/notes"><input name="author" required maxlength="40"><input name="text" required maxlength="500"><button>Pin it</button></form>`)
})

app.post('/notes', (req, res) => {
  const { author, text } = req.body ?? {}
  if (typeof author !== 'string' || typeof text !== 'string' || !author || !text || author.length > 40 || text.length > 500) {
    return res.status(400).json({ error: 'Send an author and a text' })
  }
  db.prepare('INSERT INTO notes (author, text) VALUES (?, ?)').run(author, text)
  res.redirect(303, '/')
})

app.listen(PORT)
