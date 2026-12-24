import { useId, useRef, useState } from 'react'

export function SignUp({ onDone }) {
  const id = useId()
  const input = useRef(null)
  const [error, setError] = useState('')

  function submit(e) {
    e.preventDefault()
    const email = input.current.value.trim()
    if (!email.includes('@')) {
      setError('Write an email address with an @, like mira@moonwell.example')
      input.current.focus() // bring people to the problem
      return
    }
    setError('')
    onDone(email)
  }

  return (
    <form onSubmit={submit} noValidate>
      <label htmlFor={id}>Email</label>
      <input
        id={id}
        ref={input}
        type="email"
        autoComplete="email"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {/* Not only red: the words say what is wrong */}
      {error && <p id={`${id}-error`}>{error}</p>}
      <button>Sign up</button>
    </form>
  )
}
