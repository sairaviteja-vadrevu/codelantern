import { useEffect, useState } from 'react'
import { badges, read, secret, type Read } from './read-badge'
import { Seg } from './bits'
import './tokens.css'

const day = new Intl.DateTimeFormat('en-GB', { dateStyle: 'long', timeStyle: 'short' })

/** Change a token, and see what the door says */
export function Badge() {
  const [token, setToken] = useState(badges[0][1]), [seen, setSeen] = useState<Read>()
  useEffect(() => {
    let here = true
    read(token.trim()).then((r) => { if (here) setSeen(r) })
    return () => { here = false }
  }, [token])
  const parts = token.trim().split('.')
  const open = seen?.seal === 'fits' && !!seen.until && !seen.late
  const why = !seen ? '' : seen.seal === 'none' ? 'There is no seal on it. Anybody could have written this.'
    : seen.seal === 'broken' ? 'The seal does not fit. Somebody changed the text, or it was made with another secret.'
    : !seen.until ? 'The seal fits, but it does not say when it ends.'
    : seen.late ? 'The seal fits, but its time is over.' : 'The seal fits, and there is still time.'
  return (
    <div className="sheet cutter">
      <Seg label="Practice tokens" value={badges.find(([, t]) => t === token)?.[0] ?? ''} onChange={(name) => setToken(badges.find((b) => b[0] === name)![1])} options={badges.map(([name]) => [name, name])} />
      <label htmlFor="badge">Now change one letter in it</label>
      <textarea id="badge" rows={4} maxLength={4000} value={token} spellCheck={false} autoCapitalize="none" autoCorrect="off" onChange={(e) => setToken(e.target.value)} aria-describedby="badge-note" />
      <p className="cutter-out badge-out" aria-hidden>{parts.map((p, i) => <span key={i} className={`t${Math.min(i, 3)}`}>{i > 0 && '.'}{p}</span>)}</p>
      <dl className="badge-parts">
        <div className="t0"><dt>Header</dt><dd>{seen?.head ? <pre>{seen.head}</pre> : 'This part cannot be read.'}</dd></div>
        <div className="t1"><dt>Facts</dt><dd>{seen?.facts ? <pre>{seen.facts}</pre> : 'This part cannot be read.'}{seen?.until && <small>Ends on {day.format(seen.until)}</small>}</dd></div>
        <div className="t2"><dt>Seal</dt><dd>{seen?.seal === 'fits' ? 'It fits.' : seen?.seal === 'none' ? 'There is none.' : 'It does not fit.'}</dd></div>
      </dl>
      <p className="cutter-n" aria-live="polite">{seen && <><b>{open ? 'The door opens.' : 'The door stays shut.'}</b> {why}</>}</p>
      <p className="cutter-n" id="badge-note">These are sealed with the practice secret <code>{secret}</code>. Everything stays in your browser. Still, never paste a real token into a website, not even this one.</p>
    </div>
  )
}
