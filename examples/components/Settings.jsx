import { useSaved } from './useSaved.js'

export function Settings() {
  const [name, setName] = useSaved('name', '')
  return (
    <label>
      Your name
      <input value={name} onChange={(e) => setName(e.target.value)} />
    </label>
  )
}
