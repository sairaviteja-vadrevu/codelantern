import { useState } from 'react'

// Props come in from outside. This piece keeps nothing by itself.
function Lantern({ name, on, onToggle }) {
  return (
    <button aria-pressed={on} onClick={onToggle}>
      {name} {on ? '🟡' : '⚫️'}
    </button>
  )
}

export function Lanterns({ names }) {
  // The one place that knows which lanterns are on
  const [lit, setLit] = useState([])

  const toggle = (name) =>
    setLit((old) =>
      old.includes(name) ? old.filter((n) => n !== name) : [...old, name],
    )

  return (
    <section>
      {/* Counted while drawing. A second state could be wrong. */}
      <p role="status">{lit.length} of {names.length} are on</p>
      {names.map((name) => (
        <Lantern
          key={name}
          name={name}
          on={lit.includes(name)}
          onToggle={() => toggle(name)}
        />
      ))}
    </section>
  )
}
