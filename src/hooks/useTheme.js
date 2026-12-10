import { useEffect } from 'react'
import { flushSync } from 'react-dom'
import { useStoredState } from './useStoredState'

const systemTheme = () =>
  window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'

// Пока пользователь сам не выбрал тему, следуем настройке системы.
// После первого переключения выбор запоминается в localStorage.
export function useTheme() {
  const [stored, setStored] = useStoredState('shop:theme', null)
  const theme = stored === 'light' || stored === 'dark' ? stored : systemTheme()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  // Плавная смена: браузер делает один снимок страницы и растворяет его в новый.
  // Это быстрее, чем анимировать цвета каждого элемента. Без поддержки — просто мгновенно.
  const toggleTheme = () => {
    const next = theme === 'dark' ? 'light' : 'dark'
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduce) {
      setStored(next)
      return
    }
    document.startViewTransition(() => {
      flushSync(() => setStored(next))
      document.documentElement.dataset.theme = next
    })
  }

  return { theme, toggleTheme }
}
