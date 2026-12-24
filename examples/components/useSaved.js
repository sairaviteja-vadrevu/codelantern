import { useEffect, useState } from 'react'

// Works like useState, but the value is still there after a reload
export function useSaved(key, first) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? first
    } catch {
      return first // storage is blocked, or somebody changed the text
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // It is only a memory. The page works without it.
    }
  }, [key, value])

  return [value, setValue]
}
