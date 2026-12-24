import { lazy, Suspense, useState } from 'react'

// This file is not in the first download.
// The browser fetches it when somebody opens the map.
const StarMap = lazy(() => import('./StarMap.jsx'))

export function App() {
  const [open, setOpen] = useState(false)
  return (
    <main>
      <h1>Moonwell</h1>
      <button onClick={() => setOpen(true)}>Show the star map</button>
      {/* The box has its size from the start, so nothing jumps */}
      <div style={{ minHeight: 320 }}>
        {open && (
          <Suspense fallback={<p>Loading the map…</p>}>
            <StarMap />
          </Suspense>
        )}
      </div>
    </main>
  )
}
