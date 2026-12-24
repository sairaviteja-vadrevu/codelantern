import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { Pip } from '../ui/art'
import { Link } from '../ui/bits'

export default function NotFound() {
  useEffect(() => { document.title = 'Off the court | Ten Hops' }, [])
  return (
    <main id="main" className="wrap page-head c-yellow" style={{ minHeight: '68dvh' }}>
      <Pip mood="sad" width={110} />
      <h1 style={{ marginTop: 20 }}>404: off the court</h1>
      <p>The server heard you and has no such page. That is exactly what this code means.</p>
      <Link className="btn hot big" to="/" viewTransition style={{ marginTop: 24 }}>Back to square one<ArrowRight /></Link>
    </main>
  )
}
