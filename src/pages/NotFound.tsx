import { useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { Pip } from '../ui/art'
import { Link } from '../ui/bits'

export default function NotFound() {
  useEffect(() => { document.title = 'No such page | Codelantern' }, [])
  return (
    <main id="main" className="wrap page-head c-yellow" style={{ minHeight: '68dvh' }}>
      <Pip mood="sad" width={110} />
      <h1 style={{ marginTop: 20 }}>404: no such page</h1>
      <p>The server heard you and has no such page. That is exactly what this code means.</p>
      <Link className="btn hot big" to="/" viewTransition style={{ marginTop: 24 }}>Back to the topics<ArrowRight /></Link>
    </main>
  )
}
