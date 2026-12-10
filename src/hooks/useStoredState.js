import { useEffect, useState } from 'react'

// Как useState, но значение сохраняется в localStorage.
// Если localStorage недоступен (приватный режим и т.п.), просто работает в памяти.
export function useStoredState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const raw = window.localStorage.getItem(key)
      return raw !== null ? JSON.parse(raw) : initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* хранилище недоступно — не страшно */
    }
  }, [key, value])

  return [value, setValue]
}
